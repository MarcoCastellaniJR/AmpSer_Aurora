REM Arquivo VBS para iniciar Amparo Service completamente invisível
REM Duplo clique para rodar sem exibir janelas de terminal

Set objShell = CreateObject("WScript.Shell")
Set objFSO = CreateObject("Scripting.FileSystemObject")

strBackendPath = "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend"
strFrontendPath = "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser"
strMySQLPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

REM Verificar se MySQL está rodando
REM Tentar conectar ao MySQL
On Error Resume Next
Set objExec = objShell.Exec(strMySQLPath & " -u root -pcastellani -e ""SELECT 1""")
strOutput = objExec.StdOut.ReadAll()
If Err.Number <> 0 Then
    MsgBox "ERRO: MySQL não está rodando!" & vbCrLf & vbCrLf & "Para iniciar:" & vbCrLf & "Start-Service MySQL80 (PowerShell Admin)", vbExclamation, "Amparo Service - Erro"
    WScript.Quit 1
End If
On Error GoTo 0

REM Iniciar Backend em background invisível
objShell.Run strBackendPath & "\server.js", 0, False

REM Aguardar 2 segundos
WScript.Sleep 2000

REM Iniciar Frontend em background invisível
objShell.Run "cmd /c cd /d """ & strFrontendPath & """ && npm run dev", 0, False

REM Exibir notificação de sucesso
MsgBox "✓ Amparo Service iniciado com sucesso!" & vbCrLf & vbCrLf & "Acesse:" & vbCrLf & "• Frontend: http://localhost:3000" & vbCrLf & "• Backend: http://localhost:5000" & vbCrLf & "• Banco: localhost:3306" & vbCrLf & vbCrLf & "Para parar:" & vbCrLf & "taskkill /IM node.exe /F", vbInformation, "Amparo Service"

WScript.Quit 0
