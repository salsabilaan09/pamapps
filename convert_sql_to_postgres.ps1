param(
    [string]$InputPath = (Join-Path $PSScriptRoot 'qa-pamapps.sql'),
    [string]$OutputPath = (Join-Path $PSScriptRoot 'qa-pamapps-pg.sql')
)

$ErrorActionPreference = 'Stop'

function Convert-MySqlStringLiteral {
    param([string]$Content)

    if ($Content.IndexOf('\') -lt 0) {
        return "E'$($Content.Replace("'", "''"))'"
    }

    $converted = New-Object System.Text.StringBuilder
    for ($i = 0; $i -lt $Content.Length; $i++) {
        $character = $Content[$i]
        if ($character -eq '\') {
            if ($i + 1 -ge $Content.Length) {
                [void]$converted.Append('\\')
                continue
            }

            $i++
            switch ($Content[$i]) {
                "'" { [void]$converted.Append("''") }
                '"' { [void]$converted.Append('"') }
                '\' { [void]$converted.Append('\\') }
                '0' { throw 'Literal MySQL berisi NUL (\0), yang tidak dapat disimpan sebagai teks PostgreSQL.' }
                'b' { [void]$converted.Append('\b') }
                'f' { [void]$converted.Append('\f') }
                'n' { [void]$converted.Append('\n') }
                'r' { [void]$converted.Append('\r') }
                't' { [void]$converted.Append('\t') }
                'Z' { [void]$converted.Append('\032') }
                default { [void]$converted.Append($Content[$i]) }
            }
        }
        elseif ($character -eq "'") {
            [void]$converted.Append("''")
        }
        else {
            [void]$converted.Append($character)
        }
    }

    return "E'$($converted.ToString())'"
}

function Convert-QuotedTokens {
    param([string]$Text)

    $tokenPattern = @'
(?s)"(?:\\.|""|[^"\\])*"|'(?:\\.|''|[^'\\])*'|`(?:``|[^`])*`|;|[^'"`;]+
'@
    $matches = [regex]::Matches($Text, $tokenPattern)
    $converted = New-Object System.Text.StringBuilder
    $matchedLength = 0

    foreach ($match in $matches) {
        $token = $match.Value
        $matchedLength += $token.Length

        if ($token.Length -ge 2 -and ($token[0] -eq '"' -or $token[0] -eq "'")) {
            $content = $token.Substring(1, $token.Length - 2)
            if ($content -match '^0000-00-00(?: 00:00:00)?$') {
                [void]$converted.Append('NULL')
            }
            else {
                [void]$converted.Append((Convert-MySqlStringLiteral $content))
            }
        }
        elseif ($token.Length -ge 2 -and $token[0] -eq '`') {
            $identifier = $token.Substring(1, $token.Length - 2).Replace('``', '`').Replace('"', '""')
            [void]$converted.Append('"').Append($identifier).Append('"')
        }
        else {
            [void]$converted.Append($token)
        }
    }

    if ($matchedLength -ne $Text.Length) {
        throw 'Ditemukan kutip SQL yang tidak berpasangan; file sumber tidak diubah.'
    }

    return $converted.ToString()
}

function Split-SqlStatements {
    param([string]$Text)

    $tokenPattern = @'
(?s)"(?:\\.|""|[^"\\])*"|'(?:\\.|''|[^'\\])*'|`(?:``|[^`])*`|;|[^'"`;]+
'@
    $statements = New-Object 'System.Collections.Generic.List[string]'
    $current = New-Object System.Text.StringBuilder
    $matches = [regex]::Matches($Text, $tokenPattern)
    $matchedLength = 0

    foreach ($match in $matches) {
        $token = $match.Value
        $matchedLength += $token.Length
        if ($token -eq ';') {
            $statement = $current.ToString().Trim()
            if ($statement.Length -gt 0) {
                $statements.Add("$statement;")
            }
            [void]$current.Clear()
        }
        else {
            [void]$current.Append($token)
        }
    }

    if ($matchedLength -ne $Text.Length) {
        throw 'Ditemukan kutip SQL yang tidak berpasangan; file sumber tidak diubah.'
    }

    if ($current.ToString().Trim().Length -gt 0) {
        throw 'Ada perintah SQL yang tidak berakhir dengan titik koma; file sumber tidak diubah.'
    }

    return ,$statements.ToArray()
}

function Convert-CreateTable {
    param([string]$Statement)

    $Statement = [regex]::Replace(
        $Statement,
        '(?i)\b(TINYINT|SMALLINT|MEDIUMINT|BIGINT|INTEGER|INT)(?:\s*\(\s*\d+\s*\))?',
        [System.Text.RegularExpressions.MatchEvaluator]{
            param($match)
            switch ($match.Groups[1].Value.ToUpperInvariant()) {
                'TINYINT' { 'SMALLINT'; break }
                'SMALLINT' { 'SMALLINT'; break }
                'MEDIUMINT' { 'INTEGER'; break }
                'BIGINT' { 'BIGINT'; break }
                default { 'INTEGER' }
            }
        }
    )
    $Statement = [regex]::Replace($Statement, '(?i)\b(LONGTEXT|MEDIUMTEXT|TINYTEXT)\b', 'TEXT')
    $Statement = [regex]::Replace($Statement, '(?i)\bDATETIME\b', 'TIMESTAMP')
    $Statement = [regex]::Replace($Statement, '(?i)\bDOUBLE(?:\s+PRECISION)?\b', 'DOUBLE PRECISION')
    $Statement = [regex]::Replace($Statement, '(?i)\bFLOAT(?:\s*\(\s*\d+(?:\s*,\s*\d+)?\s*\))?', 'REAL')
    $Statement = [regex]::Replace($Statement, '(?i)\s+UNSIGNED\b', '')

    $tableName = $null
    if ($Statement -match '(?is)^\s*CREATE\s+TABLE\s+"((?:""|[^"])*)"') {
        $tableName = $Matches[1].Replace('""', '"')
    }

    $identityColumns = New-Object 'System.Collections.Generic.List[string]'
    $Statement = [regex]::Replace(
        $Statement,
        '(?im)^(\s*)"((?:""|[^"])*)"\s+(SMALLINT|INTEGER|BIGINT)(\s+NOT NULL)?\s+AUTO_INCREMENT\b',
        [System.Text.RegularExpressions.MatchEvaluator]{
            param($match)
            $columnName = $match.Groups[2].Value.Replace('""', '"')
            $identityColumns.Add($columnName)
            $nullClause = $match.Groups[4].Value
            $match.Groups[1].Value + '"' + $match.Groups[2].Value + '" ' +
                $match.Groups[3].Value + ' GENERATED BY DEFAULT AS IDENTITY' + $nullClause
        }
    )

    $Statement = [regex]::Replace(
        $Statement,
        '(?is)\)\s*(?:ENGINE\s*=|TYPE\s*=|DEFAULT\s+CHARSET\s*=|CHARSET\s*=|COLLATE\s*=|ROW_FORMAT\s*=|AUTO_INCREMENT\s*=)[\s\S]*?;\s*$',
        ');'
    )

    if ($tableName -and $identityColumns.Count -gt 0) {
        foreach ($columnName in $identityColumns) {
            $tableSql = '"' + $tableName.Replace('"', '""') + '"'
            $columnSql = '"' + $columnName.Replace('"', '""') + '"'
            $tableLiteral = ("'" + $tableSql.Replace("'", "''") + "'")
            $columnLiteral = ("'" + $columnName.Replace("'", "''") + "'")
            $sequenceResets.Add("SELECT setval(pg_get_serial_sequence($tableLiteral, $columnLiteral), GREATEST(COALESCE(MAX($columnSql), 1), 1), MAX($columnSql) IS NOT NULL) FROM $tableSql;")
        }
    }

    return $Statement
}

function Split-AlterClauses {
    param([string]$Text)

    $clauses = New-Object 'System.Collections.Generic.List[string]'
    $current = New-Object System.Text.StringBuilder
    $depth = 0
    $inIdentifier = $false

    for ($i = 0; $i -lt $Text.Length; $i++) {
        $character = $Text[$i]
        if ($inIdentifier) {
            [void]$current.Append($character)
            if ($character -eq '"' -and $i + 1 -lt $Text.Length -and $Text[$i + 1] -eq '"') {
                $i++
                [void]$current.Append($Text[$i])
            }
            elseif ($character -eq '"') {
                $inIdentifier = $false
            }
            continue
        }

        if ($character -eq '"') {
            $inIdentifier = $true
            [void]$current.Append($character)
        }
        elseif ($character -eq '(') {
            $depth++
            [void]$current.Append($character)
        }
        elseif ($character -eq ')') {
            $depth--
            [void]$current.Append($character)
        }
        elseif ($character -eq ',' -and $depth -eq 0) {
            $clauses.Add($current.ToString().Trim())
            [void]$current.Clear()
        }
        else {
            [void]$current.Append($character)
        }
    }

    if ($current.ToString().Trim().Length -gt 0) {
        $clauses.Add($current.ToString().Trim())
    }
    return ,$clauses.ToArray()
}

function Convert-AlterTable {
    param([string]$Statement)

    if ($Statement -notmatch '(?is)^\s*ALTER\s+TABLE\s+("[^"]+")\s+([\s\S]*);\s*$') {
        throw "Format ALTER TABLE tidak dikenali: $Statement"
    }

    $tableSql = $Matches[1]
    $clauses = Split-AlterClauses $Matches[2]
    foreach ($clause in $clauses) {
        if ($clause -match '(?i)^\s*(?:MODIFY|CHANGE)\b') {
            return @()
        }
    }

    $converted = New-Object 'System.Collections.Generic.List[string]'
    foreach ($clause in $clauses) {
        if ($clause -match '(?is)^\s*ADD\s+PRIMARY\s+KEY\s*\(([\s\S]*)\)\s*$') {
            $converted.Add("ALTER TABLE $tableSql ADD PRIMARY KEY ($($Matches[1]));")
            continue
        }

        if ($clause -match '(?is)^\s*ADD\s+(UNIQUE\s+)?(?:KEY|INDEX)\s+"((?:""|[^"])*)"\s*\(([\s\S]*)\)\s*$') {
            $isUnique = [bool]$Matches[1]
            $originalName = $Matches[2].Replace('""', '"')
            $columns = $Matches[3]
            $tableName = $tableSql.Substring(1, $tableSql.Length - 2).Replace('""', '"')
            $indexName = "${tableName}_$originalName"
            if ($indexName.Length -gt 63) {
                $hashBytes = [System.Security.Cryptography.SHA256]::Create().ComputeHash([System.Text.Encoding]::UTF8.GetBytes($indexName))
                $hash = ([System.BitConverter]::ToString($hashBytes)).Replace('-', '').Substring(0, 8).ToLowerInvariant()
                $indexName = $indexName.Substring(0, 54) + '_' + $hash
            }
            $indexSql = '"' + $indexName.Replace('"', '""') + '"'
            $uniqueSql = if ($isUnique) { 'UNIQUE ' } else { '' }
            $converted.Add("CREATE ${uniqueSql}INDEX $indexSql ON $tableSql ($columns);")
            continue
        }

        if ($clause -match '(?i)^\s*ADD\s+(?:UNIQUE\s+)?(?:KEY|INDEX)\b') {
            throw "Format indeks MySQL tidak dikenali: $clause"
        }

        $converted.Add("ALTER TABLE $tableSql $clause;")
    }

    return ,$converted.ToArray()
}

$resolvedInput = [System.IO.Path]::GetFullPath($InputPath)
$resolvedOutput = [System.IO.Path]::GetFullPath($OutputPath)
if ($resolvedInput -eq $resolvedOutput) {
    throw 'File output harus berbeda dari file sumber.'
}
if (-not [System.IO.File]::Exists($resolvedInput)) {
    throw "File sumber tidak ditemukan: $resolvedInput"
}

$sql = [System.IO.File]::ReadAllText($resolvedInput, [System.Text.Encoding]::UTF8)
$sql = $sql.TrimStart([char]0xFEFF)
$sql = [regex]::Replace($sql, '(?s)/\*![\s\S]*?\*/', '')
$sql = [regex]::Replace($sql, '(?s)/\*[\s\S]*?\*/', '')
$sql = [regex]::Replace($sql, '(?m)^\s*--[^\r\n]*(?:\r?\n|$)', '')
$sql = [regex]::Replace($sql, '(?m)^\s*#[^\r\n]*(?:\r?\n|$)', '')

$sourceStatements = Split-SqlStatements $sql
$createStatements = New-Object 'System.Collections.Generic.List[string]'
$insertStatements = New-Object 'System.Collections.Generic.List[string]'
$otherStatements = New-Object 'System.Collections.Generic.List[string]'
$indexStatements = New-Object 'System.Collections.Generic.List[string]'
$sequenceResets = New-Object 'System.Collections.Generic.List[string]'

foreach ($sourceStatement in $sourceStatements) {
    if ($sourceStatement -match '^\s*(?i:SET\b|START\s+TRANSACTION\b|COMMIT\b|LOCK\s+TABLES\b|UNLOCK\s+TABLES\b)') {
        continue
    }

    $statement = Convert-QuotedTokens $sourceStatement
    if ($statement -match '^\s*(?i:CREATE\s+TABLE)\b') {
        $createStatements.Add((Convert-CreateTable $statement))
    }
    elseif ($statement -match '^\s*(?i:INSERT\s+INTO)\b') {
        $insertStatements.Add($statement)
    }
    elseif ($statement -match '^\s*(?i:ALTER\s+TABLE)\b') {
        foreach ($convertedAlter in (Convert-AlterTable $statement)) {
            $indexStatements.Add($convertedAlter)
        }
    }
    else {
        $otherStatements.Add($statement)
    }
}

$orderedStatements = New-Object 'System.Collections.Generic.List[string]'
foreach ($statement in $createStatements) { $orderedStatements.Add($statement) }
foreach ($statement in $insertStatements) { $orderedStatements.Add($statement) }
foreach ($statement in $sequenceResets) { $orderedStatements.Add($statement) }
foreach ($statement in $otherStatements) { $orderedStatements.Add($statement) }
foreach ($statement in $indexStatements) { $orderedStatements.Add($statement) }

$output = [string]::Join("`r`n`r`n", $orderedStatements.ToArray()) + "`r`n"
$utf8WithoutBom = New-Object System.Text.UTF8Encoding -ArgumentList $false
[System.IO.File]::WriteAllText($resolvedOutput, $output, $utf8WithoutBom)

Write-Output "Konversi selesai: $resolvedOutput"
Write-Output ("CREATE TABLE: {0}; INSERT: {1}; statement indeks/ALTER: {2}" -f $createStatements.Count, $insertStatements.Count, $indexStatements.Count)
