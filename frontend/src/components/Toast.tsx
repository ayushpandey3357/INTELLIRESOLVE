import React from 'react';
import { Toaster } from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { resolvedTheme } = useTheme();

  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          className: '',
          duration: 4000,
          style: {
            background: resolvedTheme === 'dark' ? '#1f2937' : '#ffffff',
            color: resolvedTheme === 'dark' ? '#ffffff' : '#1f2937',
            border: resolvedTheme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px',
            maxWidth: '500px',
          },
          success: {
               duration: 3000,
               iconTheme: {
               primary: '#10b981',
               secondary: '#ffffff',
              },
            },
          error: {
             duration: 5000,
             iconTheme: {
             primary: '#ef4444',
             secondary: '#ffffff',
           },
          },
        }}
       
      />
      {children}
    </>
  );
};