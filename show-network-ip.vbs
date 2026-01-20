REM Script VBS para mostrar IP da rede - Amparo Service
REM Mostra o IP fixo para compartilhar com outros usuários

Set objShell = CreateObject("WScript.Shell")
Set objNetwork = CreateObject("WScript.Network")
Set objWMI = GetObject("winmgmts:")

Dim strIP, strComputer

strComputer = objNetwork.ComputerName

' Obter IP local
Set colItems = objWMI.ExecQuery("Select IPAddress from Win32_NetworkAdapterConfiguration where IPEnabled=true")

Dim arrIPs()
Dim i = 0

For Each objItem in colItems
    If Not IsNull(objItem.IPAddress) Then
        For Each strAddr in objItem.IPAddress
            If Left(strAddr, 3) <> "169" And strAddr <> "127.0.0.1" Then
                If i = 0 Then
                    strIP = strAddr
                Else
                    ReDim Preserve arrIPs(i)
                End If
                i = i + 1
            End If
        Next
    End If
Next

If strIP = "" Then
    strIP = "localhost"
End If

Const PORT_FRONTEND = 3000
Const PORT_BACKEND = 5000

' Mensagem com formatação
strMsg = "════════════════════════════════════════════════════════" & vbCrLf & _
"        🌐 INFORMAÇÕES DE ACESSO - AMPARO SERVICE" & vbCrLf & _
"════════════════════════════════════════════════════════" & vbCrLf & vbCrLf & _
"🖥️  SEU COMPUTADOR:" & vbCrLf & _
"   Nome: " & strComputer & vbCrLf & _
"   IP Local: " & strIP & vbCrLf & vbCrLf & _
"📱 ACESSO LOCAL (Sua Máquina):" & vbCrLf & _
"   Frontend: http://localhost:" & PORT_FRONTEND & vbCrLf & _
"   Backend:  http://localhost:" & PORT_BACKEND & vbCrLf & vbCrLf & _
"🌐 ACESSO VIA REDE (Para Compartilhar):" & vbCrLf & _
"   Frontend: http://" & strIP & ":" & PORT_FRONTEND & vbCrLf & _
"   Backend:  http://" & strIP & ":" & PORT_BACKEND & vbCrLf & vbCrLf & _
"⚡ ESTE É O IP FIXO ENQUANTO O SERVIDOR ESTIVER RODANDO!" & vbCrLf & vbCrLf & _
"✓ O URL da Rede foi copiado para a área de transferência!" & vbCrLf & _
"  Cole para compartilhar com outros usuários." & vbCrLf & vbCrLf & _
"════════════════════════════════════════════════════════"

' Copiar para clipboard
Set objClip = objShell.Exec("cmd /c echo http://" & strIP & ":" & PORT_FRONTEND & " | clip")

' Mostrar mensagem
MsgBox strMsg, 64, "Amparo Service - IP da Rede"

WScript.Quit 0
