import * as fs from 'fs'
import * as path from 'path'
import * as vscode from 'vscode'

import {
  Configuration,
  GenerateService,
  getConfiguration,
} from 'wgw-openapi-to-ts'
import {
  defaultErrorHtml,
  getTotalRoutesByUrl,
  getWorkSpaceFolder,
} from '../utils'
import { createConfigFile } from './createConfigFile'
import type { ReceiveData, SendData } from '../../typings'

export const genSimpleServiceTP = async () => {
  const extensionPath = process.env.EXTENSION_PATH!
  let webviewPanel: vscode.WebviewPanel
  try {
    const config = getConfiguration()
    if (!config) {
      let isCreate = await vscode.window.showQuickPick(
        [
          { label: '是', value: 'confirm' },
          { label: '否', value: 'cancel' },
        ],
        { placeHolder: '未检测到配置文件，是否要创建？' },
      )
      if (isCreate?.value === 'confirm') await createConfigFile()
      return
    }

    //创建webview面板
    webviewPanel = vscode.window.createWebviewPanel(
      'genApiDeclare', // 标识
      '生成Api的Ts类型', // title
      vscode.ViewColumn.One, // 在哪里显示webview
      {
        enableScripts: true, // 启用js脚本
        retainContextWhenHidden: true, // 界页面隐藏时保留上下文
        // 只允许webview加载我们插件的`dist`目录下的资源
        localResourceRoots: [
          vscode.Uri.file(path.join(extensionPath, 'webview/dist')),
        ],
      },
    )

    if (process.env.NODE_ENV === 'development') {
      // 本地调试
      const baseUrl = 'http://localhost:5173/$root'
      let html = await fetch(baseUrl).then((res) => res.text())
      html = html.replace(/\/\$root/g, baseUrl)
      webviewPanel.webview.html = html
    } else {
      // 加载插件的
      const htmlPath = path.resolve(extensionPath, 'webview/dist/index.html')
      const webAppHtml = fs.readFileSync(htmlPath, { encoding: 'utf-8' })
      const rootPath = vscode.Uri.file(path.join(extensionPath, 'webview/dist'))
      const baseUri = webviewPanel.webview.asWebviewUri(rootPath)
      webviewPanel.webview.html = webAppHtml.replace(
        /\/\$root/g,
        baseUri.toString(),
      )
    }

    // 监听webview的postMessage
    webviewPanel.webview.onDidReceiveMessage(
      async (receiveData: ReceiveData) => {
        try {
          if (receiveData.type == 'submit') {
            // 提交时生成ts文件
            await onSubmit(receiveData, config)
            postMessage({ success: true })
          } else if (receiveData.type == 'info') {
            await onOpenJsonUrlChange(receiveData.schemaPath)
          }
        } catch (error: any) {
          vscode.window.showErrorMessage(`生成失败：${error.message}`)
          postMessage({
            errorMessage: error.message,
            success: false,
          })
        }
      },
    )

    setTimeout(() => {
      postMessage({
        type: 'init-config',
        config: { schemaPaths: config?.schemaPaths },
      })
    }, 1000)

    // 发送消息到webview
    function postMessage(originSendData: Omit<SendData, 'source'>) {
      const sendData = Object.assign({}, originSendData, { source: 'vscode' })
      webviewPanel?.webview?.postMessage?.(sendData)
    }

    // 在webview选择url后，需要加载router配置
    async function onOpenJsonUrlChange(schemaPath: string) {
      const routesOptions = await getTotalRoutesByUrl(schemaPath)
      if (!routesOptions) {
        throw new Error('获取 openapi 数据失败，请检查路径是否有效')
      }
      postMessage({
        type: 'init-config',
        config: { routesOptions },
      })
    }
  } catch (error: any) {
    vscode.window.showErrorMessage(error.message)
    webviewPanel!.webview.html = defaultErrorHtml
  }
}

async function onSubmit(receiveData: ReceiveData, config: Configuration) {
  let { schemaPath, routes, isReplace } = receiveData

  const templatesFolder = path.join(
    process.env.EXTENSION_PATH!,
    'node_modules/wgw-openapi-to-ts/templates',
  )
  console.log('templatesFolder ==> ', templatesFolder)

  const serversPath = path.join(getWorkSpaceFolder(), config.serversPath || '')

  const generateService = new GenerateService({
    schemaPath,
    includes: routes,
    serversPath: serversPath,
    templatesFolder: templatesFolder,
    overrideMode: isReplace ? 'over-same' : 'skip-same',
  })

  await generateService.run()

  vscode.window.showInformationMessage('生成ts类型声明与请求方法成功')
}
