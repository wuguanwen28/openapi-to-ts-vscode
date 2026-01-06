import { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ConfigProvider, theme } from 'antd';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

const _App = () => {
  const getTheme = (className: string) => {
    return className == 'vscode-dark'
      ? { algorithm: theme.darkAlgorithm, token: { colorPrimary: '#4fc1ff' } }
      : { algorithm: theme.defaultAlgorithm };
  };
  const body = document.getElementsByTagName('body')[0];

  const [Theme, setTheme] = useState(getTheme(body.className));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(getTheme(body.className));
    });
    observer.observe(body, { attributes: true, attributeFilter: ['class'] });
  }, []);
  return (
    <ConfigProvider theme={Theme}>
      <App />
    </ConfigProvider>
  );
};

root.render(<_App />);
