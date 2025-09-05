'use client';

import { Spin } from 'antd';

export default function Loading() {
  return (
    <div className='flex h-screen items-center justify-center'>
      <Spin spinning={true} tip='Cargando proyecto...' size='large'>
        <div style={{ minHeight: 48 }} />
      </Spin>
    </div>
  );
}
