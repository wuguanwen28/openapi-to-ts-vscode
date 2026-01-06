import * as vscode from 'vscode'
import { getWorkSpaceFolder } from './utils.js'
import { createConfigFile } from './commands/createConfigFile.js'
import { genSimpleServiceTP } from './commands/genSimpleServiceTP.js'

export function activate(context: vscode.ExtensionContext) {
  process.env.__VSCODE_EXTENSION__ = 'true'
  process.env.WORKSPACE_FOLDER = getWorkSpaceFolder()
  process.env.EXTENSION_PATH = context.extensionPath

  const genConfigFileCmd = vscode.commands.registerCommand(
    'openapi-to-ts.create-config-file',
    createConfigFile,
  )

  // 生成部分的ts类型声明与方法
  const genSimpleServiceTPCmd = vscode.commands.registerCommand(
    'openapi-to-ts.gen-serviceTP',
    genSimpleServiceTP,
  )

  context.subscriptions.push(genConfigFileCmd, genSimpleServiceTPCmd)
}

export function deactivate() {}
