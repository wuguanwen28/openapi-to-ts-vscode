import * as vscode from 'vscode'
import { InitConfig } from 'wgw-openapi-to-ts'

export async function createConfigFile() {
  try {
    const init = new InitConfig()
    const filePath = await init.run()
    vscode.window.showTextDocument(vscode.Uri.file(filePath!))
    vscode.window.showInformationMessage('生成配置文件成功')
  } catch (error: any) {
    let message = error instanceof Error ? error.message : error
    vscode.window.showErrorMessage(message, '确认')
  }
}
