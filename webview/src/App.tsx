import { useEffect, useMemo, useState } from 'react';
import {
  Form,
  Select,
  message,
  Radio,
  Collapse,
  Checkbox,
  Row,
  Col,
  Button,
  Spin,
  Input,
  Empty,
} from 'antd';
import 'antd/dist/reset.css';
import './App.scss';
import type {
  ChannelData,
  Methods,
  Route,
  RoutesOptions,
  SendData,
} from '../../typings';
import type { CheckboxProps, CollapseProps, SelectProps } from 'antd';

const colorMap: {
  [key in Methods]: string;
} = {
  put: '#fca130',
  get: '#61affe',
  post: '#49cc90',
  head: '#9012fe',
  patch: '#50e3c2',
  delete: '#f93e3e',
  options: '#0d5aa7',
};

let vscode: any;
try {
  // @ts-ignore
  vscode = acquireVsCodeApi && acquireVsCodeApi();
} catch (error) {
  console.log('acquireVsCodeApiError');
}

function encodeMessageData(
  data: any,
  options?: { type: ChannelData['type'] },
): ChannelData {
  return Object.assign({}, data, {
    source: 'webview',
    type: options?.type || 'info',
  });
}

const getKey = (route: Route) => `${route.method}_${route.path}`;

function App() {
  const [form] = Form.useForm<Partial<ChannelData>>();

  const [openApiJsonUrlOptions, setOpenApiJsonUrlOptions] = useState<
    SelectProps['options']
  >([]);
  const [routerLoading, setRouterLoading] = useState(false);
  const [isLoading, setisLoading] = useState(false);
  const [curOpenUrl, setCurOpenUrl] = useState('');

  const [routesOptions, setRoutesOptions] = useState<RoutesOptions[]>();
  const [checkAllMap, setCheckAllMap] = useState<Record<string, Set<string>>>(
    {},
  );

  async function onSubmit() {
    try {
      setisLoading(true);
      const data = form.getFieldsValue();
      let routes: { method: Methods; path: string }[] = [];
      Object.values(checkAllMap).forEach((set) => {
        set.forEach((item) => {
          let [method, ...urls] = item.split('_');
          routes.push({
            method: method as Methods,
            path: urls.join('_'),
          });
        });
      });
      data.routes = routes;
      vscode.postMessage(encodeMessageData(data, { type: 'submit' }));
    } catch (error: any) {
      setisLoading(false);
      message.error(error?.message);
    }
  }

  function handleOpenJsonUrlSelect(url: string) {
    if (url === curOpenUrl) return;
    setRouterLoading(true);
    setCurOpenUrl(url);
    setRoutesOptions([]);
    vscode?.postMessage?.(
      encodeMessageData({ schemaPath: url }, { type: 'info' }),
    );
  }

  // 添加监听消息
  useEffect(() => {
    function onMessage(event: { data: SendData }) {
      const data = event.data; // The JSON data our extension sent
      if (data.source !== 'vscode') return;
      if (data.type === 'init-config') {
        const { schemaPaths, routesOptions } = data.config || {};
        if (schemaPaths) {
          setOpenApiJsonUrlOptions(schemaPaths);
          let defaultUrl = schemaPaths?.[0]?.schemaPath as string;
          form.setFieldsValue({ schemaPath: defaultUrl });
          handleOpenJsonUrlSelect(defaultUrl);
        }
        if (routesOptions) {
          setRouterLoading(false);
          setRoutesOptions(routesOptions);
        }
        return;
      }
      if (data.success) {
        message.success('成功');
      } else {
        message.error('失败原因：' + data.errorMessage);
      }
      setisLoading(false);
    }
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
    };
  }, [form]);

  const [searchValue, setSearchValue] = useState('');

  const showRoutesOptions = useMemo(() => {
    return (routesOptions || [])
      .map((item) => {
        let search = searchValue.toLocaleLowerCase();
        let name = item.name.toLocaleLowerCase();
        let desc = item.description?.toLocaleLowerCase();

        let children = item.routes?.filter((item) => {
          let url = item.path.toLocaleLowerCase();
          let desc = item.summary?.toLocaleLowerCase();
          return url.includes(search) || desc?.includes(search);
        });
        if (name.includes(search) || desc?.includes(search)) return item;
        if (children?.length) return { ...item, routes: children };
        return null;
      })
      .filter(Boolean) as RoutesOptions[];
  }, [routesOptions, searchValue]);

  const replaceValue = (value?: string) => {
    let _value = String(value ?? '').toLocaleLowerCase();
    let index = _value.indexOf(searchValue.toLocaleLowerCase());
    if (index === -1 || searchValue === '' || !_value) return value;
    let start = _value.slice(0, index);
    let result = _value.slice(index, index + searchValue.length);
    let end = _value.slice(index + searchValue.length);
    return (
      <>
        {start}
        <span style={{ color: 'red' }}>{result}</span>
        {end}
      </>
    );
  };

  const onSelect = (key: string, group: RoutesOptions) => {
    let checkedValue = checkAllMap[group.name] || new Set();
    if (checkedValue.has(key)) {
      checkedValue.delete(key);
    } else {
      checkedValue.add(key);
    }
    setCheckAllMap((prev) => ({
      ...prev,
      [group.name]: checkedValue,
    }));
  };

  const items = useMemo<CollapseProps['items']>(() => {
    return showRoutesOptions.map((item) => {
      let checkedList = item.routes?.filter((route) => {
        return checkAllMap[item.name]?.has(getKey(route));
      });
      let checkedCount = checkedList?.length || 0;
      let routesCount = item.routes?.length || 0;
      return {
        key: item.name,
        label: (
          <div className="tag-name">
            <span>{replaceValue(item.name)}</span>
            <span className="desc">{replaceValue(item.description)}</span>
          </div>
        ),
        extra: (
          <div style={{ paddingRight: '13px' }}>
            <Checkbox
              checked={checkedCount !== 0 && checkedCount === routesCount}
              indeterminate={checkedCount !== 0 && checkedCount < routesCount}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                let checked = e.target.checked;
                let value: Set<string> = checkAllMap[item.name] || new Set();
                item.routes.forEach((route) => {
                  let key = getKey(route);
                  checked ? value.add(key) : value.delete(key);
                });
                setCheckAllMap((prev) => ({
                  ...prev,
                  [item.name]: value,
                }));
              }}
            ></Checkbox>
          </div>
        ),
        children: (
          <Checkbox.Group
            style={{ display: 'block' }}
            value={Array.from(checkAllMap[item.name] || [])}
          >
            {item.routes.map((route) => {
              let key = getKey(route);
              let color = colorMap[route.method.toLocaleLowerCase() as Methods];
              return (
                <div
                  key={key}
                  className="route-item"
                  style={
                    {
                      '--color': color,
                      '--bg-color': `${color}22`,
                    } as any
                  }
                  onClick={() => onSelect(key, item)}
                >
                  <div className="route-item-method">
                    {route.method?.toLocaleUpperCase()}
                  </div>
                  <div className="route-item-name">
                    <span>{replaceValue(route.path)}</span>
                    <span className="desc">{replaceValue(route.summary)}</span>
                  </div>
                  <div>
                    <Checkbox
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(key, item);
                      }}
                      value={key}
                    ></Checkbox>
                  </div>
                </div>
              );
            })}
          </Checkbox.Group>
        ),
      };
    });
  }, [showRoutesOptions, checkAllMap, searchValue]);

  const [activeKey, setActiveKey] = useState<string[]>([]);

  useEffect(() => {
    if (!routesOptions) return;
    setActiveKey(routesOptions?.map((item) => item.name));
  }, [routesOptions]);

  const selectedCount = useMemo(
    () => Object.values(checkAllMap).reduce((a, b) => a + b.size, 0),
    [checkAllMap],
  );

  const allCount = useMemo(() => {
    return routesOptions?.map((item) => item.routes)?.flat().length || 0;
  }, [routesOptions]);

  const selectAllHandler: CheckboxProps['onChange'] = (e) => {
    let selected = {};
    if (e.target.checked) {
      selected = routesOptions?.reduce((prev, item) => {
        let routes = item.routes.map(getKey);
        prev[item.name] = new Set(routes);
        return prev;
      }, {} as any);
    }
    setCheckAllMap(selected);
  };

  return (
    <div className="App">
      <Form
        form={form}
        className="form-box"
        labelCol={{ flex: '100px' }}
        initialValues={{ routes: [{}] }}
      >
        <Row style={{ marginBottom: '24px' }}>
          <Col span={12} className="title">
            Openapi to Typescript
          </Col>
          <Col span={12} style={{ textAlign: 'right' }}>
            <Button type="primary" loading={isLoading} onClick={onSubmit}>
              提交
            </Button>
          </Col>
        </Row>
        <Form.Item
          name="schemaPath"
          label="swaggerUrl"
          rules={[{ required: true, message: 'swaggerUrl必填' }]}
        >
          <Select
            showSearch
            allowClear
            options={openApiJsonUrlOptions}
            onSelect={handleOpenJsonUrlSelect}
            placeholder="请选择swagger的路径"
            fieldNames={{ value: 'schemaPath', label: 'label' }}
          ></Select>
        </Form.Item>
        <Row style={{ marginBottom: '8px' }}>
          <Col span={8}>
            <Form.Item
              label="替换同名url"
              name="isReplace"
              initialValue={1}
              className="radio-item"
              style={{ marginBottom: 0 }}
            >
              <Radio.Group>
                <Radio value={1}>是</Radio>
                <Radio value={0}>否</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={16} className="select-all">
            <Input
              placeholder="请输入搜索内容"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ maxWidth: '220px', marginRight: '20px' }}
            ></Input>
            <span style={{ marginRight: '10px' }}>已选择：{selectedCount}</span>
            <Checkbox
              indeterminate={selectedCount > 0 && selectedCount < allCount}
              checked={selectedCount > 0 && selectedCount === allCount}
              onChange={selectAllHandler}
            ></Checkbox>
          </Col>
        </Row>
      </Form>
      <div className="routes-box">
        <div>
          {items?.length ? (
            <Collapse
              items={items}
              activeKey={activeKey}
              onChange={(key) => setActiveKey(key)}
            ></Collapse>
          ) : (
            <div className="empty-box">
              <Empty
                description="暂无数据"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </div>
          )}
          {routerLoading && <Spin></Spin>}
        </div>
      </div>
    </div>
  );
}

export default App;
