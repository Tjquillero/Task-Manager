'use client';

import { ConfigProvider } from 'antd';
import { ReactNode } from 'react';

const theme = {
  token: {
    colorPrimary: '#0077FF',
    borderRadius: 6,
  },
  components: {
    Button: {
      borderRadius: 6,
    },
    Select: {
      borderRadius: 6,
    },
    Tag: {
      borderRadius: 4,
    },
  },
};

export function AntdProvider({ children }: { children: ReactNode }) {
  return <ConfigProvider theme={theme}>{children}</ConfigProvider>;
}
