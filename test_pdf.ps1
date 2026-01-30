$file = 'C:\Users\ENGENHARIA\Documents\SISTEMA\POP\POP_1_2026-01-27_09-06-58.pdf'
$bytes = [System.IO.File]::ReadAllBytes($file)
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

if ($text -match 'OK') {
    Write-Host '✅ PDF contém OK'
} else {
    Write-Host '❌ PDF NÃO contém OK'
}

if ($text -match 'ANALISAR') {
    Write-Host '✅ PDF contém ANALISAR'
} else {
    Write-Host '❌ PDF NÃO contém ANALISAR'
}

if ($text -match 'RECUSADO') {
    Write-Host '✅ PDF contém RECUSADO'
} else {
    Write-Host '❌ PDF NÃO contém RECUSADO'
}

if ($text -match 'Anotações') {
    Write-Host '✅ PDF contém Anotações'
} else {
    Write-Host '❌ PDF NÃO contém Anotações'
}
