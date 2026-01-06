import * as vscode from 'vscode'
import type { RoutesOptions } from '../typings'
import type { PathItemObject } from 'openapi3-ts'
import { getOpenapiConfig, getTagName, type Methods } from 'wgw-openapi-to-ts'

export const getWorkSpaceFolder = () => {
  const workspaceFolders = vscode.workspace.workspaceFolders
  return workspaceFolders?.[0].uri.fsPath || ''
}

// 根据swaggerUrl来获取所有路由
export async function getTotalRoutesByUrl(
  schemaPath: string,
): Promise<RoutesOptions[] | null> {
  const openApiJson = await getOpenapiConfig(schemaPath)
  if (!openApiJson) return null
  const { tags = [], paths = {} } = openApiJson
  const tagsMap = tags.reduce(
    (prev, next) => ((prev[next.name] = next.description), prev),
    {} as Record<string, any>,
  )
  let result: Record<string, RoutesOptions> = {}
  Object.entries(paths).forEach(
    ([path, methodEntry]: [string, PathItemObject]) => {
      for (let method in methodEntry) {
        let data = { path, method, ...(methodEntry[method] || {}) }
        getTagName(data).forEach((tag) => {
          result[tag] ??= {
            name: tag,
            description: tagsMap[tag],
            routes: [],
          }
          result[tag].routes.push({
            path: path,
            method: method as Methods,
            summary: data?.summary,
          })
        })
      }
    },
  )
  return Object.values(result).sort((a, b) => a.name.localeCompare(b.name))
}

export const defaultErrorHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
</head>
<style>
  div{
    width: 100%;
    text-align: center;
    padding-top: 200px;
  }
</style>
<body>
  <div>加载出错！！</div>
</body>
</html>
`
