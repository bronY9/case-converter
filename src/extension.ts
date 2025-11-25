import * as vscode from 'vscode';

type CaseType = 'camel' | 'pascal' | 'snake' | 'constant' | 'other';

export function activate(context: vscode.ExtensionContext) {
    vscode.window.showInformationMessage('Case Converter activated!');
    
    let disposable = vscode.commands.registerCommand('case-converter.convertCase', () => {
        const editor = vscode.window.activeTextEditor;

        if (!editor) {
            vscode.window.showWarningMessage('No editor found');
            return;
        }
        
        const selection = editor.selection;
        const text = editor.document.getText(selection);
        
        convertSelectedText(editor, selection, text);
    });
    
    context.subscriptions.push(disposable);
}

function isUpper(text:string) : boolean {
	if (text >= 'A' && text <= 'Z'){
		return true;
	}
	return false;
}

function detectCase(text: string) : CaseType {
	for (let i = 0; i < text.length; i++) {
		if (text[i] == ' ') {
			return 'other';
		}
	}
	if (isUpper(text[0]) && !isUpper(text[1])) {return 'pascal';}
	if (isUpper(text[0]) && isUpper(text[1])) {return 'constant';}
	for (let i = 0; i < text.length; i++) {
		if (text[i] == '_') {
			return 'snake';
		}
		if (isUpper(text[i])) {
			return 'camel';
		}
	}
    return 'other';
}

function getNextCase(currentCase: CaseType): CaseType {
    const caseOrder: CaseType[] = ['camel', 'pascal', 'snake', 'constant', 'other'];
    const currentIndex = caseOrder.indexOf(currentCase);
    return caseOrder[(currentIndex + 1) % caseOrder.length];
}

function convertSelectedText(editor: vscode.TextEditor, selection: vscode.Selection, text: string) {
    if (!text || text.trim().length === 0) {
        vscode.window.showWarningMessage('Please select some text to convert');
        return;
    }
    const currentCase = detectCase(text);
    const nextCase = getNextCase(currentCase);
    const convertedText = convertToTargetCase(text, nextCase, currentCase);
    editor.edit(editBuilder => {
        editBuilder.replace(selection, convertedText);
    });
}

function convertToTargetCase(text: string, targetCase: CaseType, pastCase: CaseType): string {
    const words = splitIntoWords(text, pastCase);
    let res = "";
	let i = 0;

	if (targetCase == 'pascal'){
		res += words[0];
		i++;
	}

	for (; i < words.length; i++) {
		if (targetCase == 'camel' || targetCase == 'pascal' || targetCase == 'other') {
			res += (words[i][0]).toUpperCase() + words[i].slice(1);
			if (targetCase == 'other') {
				res += ' ';
			}
		}
		else if (targetCase == 'snake') {
			res += words[i] + '_';
		}else if (targetCase == 'constant') {
			res += words[i].toUpperCase() + '_';
		}
	}

	if (targetCase == 'snake' || targetCase == 'constant' || targetCase == 'other') {
		res = res.slice(0, -1);
	}
	return res;
}

function splitIntoWords(text: string, pastCase: CaseType): string[] {
    let words: string[] = [];
    if (pastCase == 'snake' || pastCase == 'constant') {
        words = text.split('_').filter(word => word.length > 0);
    }
    else if (pastCase == 'camel' || pastCase == 'pascal') {
        let s: string = '';
        for (let i = 0; i < text.length; i++) {
            if (isUpper(text[i]) && s.length > 0) {
                words.push(s);
                s = text[i];
            } else {
                s += text[i];
            }
        }
        if (s.length > 0) {
            words.push(s);
        }
    }
    else if (pastCase == 'other') { 
        words = text.split(' ').filter(word => word.length > 0);
    }
    for (let i = 0; i < words.length; i++) {
        words[i] = words[i].toLowerCase();
    }
    return words;
}