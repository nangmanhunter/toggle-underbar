import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    // package.json에 등록한 명령어 ID와 매핑
    let disposable = vscode.commands.registerCommand('toggle-underbar.toggle', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return; // 열려있는 에디터가 없으면 종료
        }

        const document = editor.document;
        const selections = editor.selections;

        // 여러 곳을 동시에 선택(Multi-cursor)했을 때도 전부 작동하도록 edit builder 사용
        editor.edit(editBuilder => {
            selections.forEach(selection => {
                // 1. 선택한 영역이 없을 때 (커서만 깜빡이고 있을 때) -> 커서가 있는 단어를 잡음
                if (selection.isEmpty) {
                    const wordRange = document.getWordRangeAtPosition(selection.active);
                    if (wordRange) {
                        toggleUnderbarForRange(document, wordRange, editBuilder);
                    }
                } 
                // 2. 블록 지정을 해서 텍스트를 선택했을 때
                else {
                    toggleUnderbarForRange(document, selection, editBuilder);
                }
            });
        });
    });

    context.subscriptions.push(disposable);
}

// 언더바를 붙이거나 떼는 핵심 토글 함수
function toggleUnderbarForRange(
    document: vscode.TextDocument, 
    range: vscode.Range, 
    editBuilder: vscode.TextEditorEdit
) {
    const text = document.getText(range);

    // 패턴 검사: 이미 단어 앞뒤로 언더바가 붙어있는지 확인 (_aaa 또는 _aaa_ 형태 대응)
    // 앞쪽에만 붙는 것을 원하시면 정규식을 '^_(.*)' 로 바꾸시면 됩니다.
    const underbarRegex = /^_(.*)$/; 

    if (underbarRegex.test(text)) {
        // 이미 언더바가 있다면 제거 (역변환)
        const unWrappedText = text.replace(underbarRegex, '$1');
        editBuilder.replace(range, unWrappedText);
    } else {
        // 언더바가 없다면 추가 (변환)
        editBuilder.replace(range, `_${text}`);
    }
}

export function deactivate() {}