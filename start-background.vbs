REM Amparo Service - Background Launcher (VBS)
REM Inicia Backend e Frontend sem exibir janelas de terminal

Set objShell = CreateObject("WScript.Shell")
Dim strOutput

' Caminhos
Const strBackendDir = "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend"
Const strFrontendDir = "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser"
Const strMySQLExe = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

' Verificar MySQL
On Error Resume Next
Set objExec = objShell.Exec(strMySQLExe & " -u root -pcastellani -e ""SELECT 1""")
objExec.Status

If Err.Number <> 0 Then
    MsgBox "MySQL nao esta respondendo!" & vbCrLf & vbCrLf & "Para iniciar:" & vbCrLf & "PowerShell (Admin) -> Start-Service MySQL80", 16, "Amparo Service - Erro"
    WScript.Quit 1
End If

On Error GoTo 0

' Iniciar Backend (invisível)
objShell.Run "cmd /c cd /d """ & strBackendDir & """ && node server.js", 0, False

' Aguardar 2 segundos
WScript.Sleep 2000

' Iniciar Frontend (invisível)
objShell.Run "cmd /c cd /d """ & strFrontendDir & """ && npm run dev", 0, False

' Aguardar 1 segundo e mostrar mensagem
WScript.Sleep 1000

' Mensagem de sucesso com formatação
strMsg = "✓ Amparo Service iniciado com sucesso em Background!" & vbCrLf & vbCrLf & _
"Acesse em seu navegador:" & vbCrLf & _
"  Frontend:  http://localhost:3000" & vbCrLf & _
"  Backend:   http://localhost:5000" & vbCrLf & _
"  Health:    http://localhost:5000/health" & vbCrLf & vbCrLf & _
"Credenciais MySQL:" & vbCrLf & _
"  Host: localhost:3306" & vbCrLf & _
"  User: root" & vbCrLf & _
"  Pass: castellani" & vbCrLf & vbCrLf & _
"Para parar os servicos:" & vbCrLf & _
"  taskkill /IM node.exe /F"

MsgBox strMsg, 64, "Amparo Service - Background"

WScript.Quit 0
