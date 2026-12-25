; EletroNIC — instalador NSIS (electron-builder)
;
; Atualização por cima: o GUID do instalador é derivado do appId
; (com.kmz.eletronic, fixo no electron/package.json). Com o mesmo
; appId, o instalador reconhece a instalação anterior no registro do
; Windows, reaproveita a pasta e substitui os arquivos — sem instalar
; um segundo EletroNIC e sem apagar os dados do usuário
; (deleteAppDataOnUninstall=false). Não trocar o appId.
;
; Atalho na área de trabalho: opção marcada pelo usuário na página
; final. O passo de instalação já cria o atalho
; (createDesktopShortcut=true); a caixa só decide se ele fica:
; desmarcada apaga, marcada recria se uma instalação anterior o tiver
; removido. Instalação silenciosa/atualização pula a página e mantém
; o comportamento padrão. Menu Iniciar é sempre criado.

!macro customFinishPage
  !ifndef HIDE_RUN_AFTER_FINISH
    Function StartApp
      ${if} ${isUpdated}
        StrCpy $1 "--updated"
      ${else}
        StrCpy $1 ""
      ${endif}
      ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "$1"
    FunctionEnd

    !define MUI_FINISHPAGE_RUN
    !define MUI_FINISHPAGE_RUN_FUNCTION "StartApp"
  !endif

  ; O MUI só oferece a caixa "Mostrar Readme" aqui; renomeamos para a
  ; opção de atalho e apontamos para a nossa função.
  !define MUI_FINISHPAGE_SHOWREADME ""
  !define MUI_FINISHPAGE_SHOWREADME_TEXT "Criar atalho na área de trabalho"
  !define MUI_FINISHPAGE_SHOWREADME_FUNCTION "CreateDesktopShortcut"
  !define MUI_PAGE_CUSTOMFUNCTION_LEAVE "RemoveDesktopShortcutIfUnchecked"
  !insertmacro MUI_PAGE_FINISH

  ; Definidas depois do MUI_PAGE_FINISH, que declara
  ; $mui.FinishPage.ShowReadme. Chamada só com a caixa marcada.
  Function CreateDesktopShortcut
    ${ifNot} ${FileExists} "$newDesktopLink"
      CreateShortCut "$newDesktopLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
      ClearErrors
      WinShell::SetLnkAUMI "$newDesktopLink" "${APP_ID}"
      System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
    ${endIf}
  FunctionEnd

  ; Roda ao clicar em Concluir, antes das ações das caixas acima.
  Function RemoveDesktopShortcutIfUnchecked
    ${NSD_GetState} $mui.FinishPage.ShowReadme $0
    ${if} $0 <> ${BST_CHECKED}
      WinShell::UninstShortcut "$newDesktopLink"
      Delete "$newDesktopLink"
      System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
    ${endIf}
  FunctionEnd
!macroend
