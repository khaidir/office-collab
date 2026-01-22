'use client'

import { ChakraProvider, extendTheme } from '@chakra-ui/react'
import './fonts.css'

const theme = extendTheme({
    fonts: {
        heading: "'Google Sans', sans-serif",
        body: "'Google Sans', sans-serif",
        mono: "'Google Sans Mono', monospace",
    },
    styles: {
        global: {
            body: {
                bg: 'gray.50',
                color: 'gray.800',
            },
            /* Smooth scrollbar global styles */
            '::-webkit-scrollbar': {
                width: '6px',
            },
            '::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '::-webkit-scrollbar-thumb': {
                background: 'gray.200',
                borderRadius: 'full',
            },
            '::-webkit-scrollbar-thumb:hover': {
                background: 'gray.300',
            },
        },
    },
    config: {
        initialColorMode: 'light',
        useSystemColorMode: false,
    },
    components: {
        Button: {
            baseStyle: {
                _focus: { boxShadow: 'none' },
            },
            variants: {
                soft: {
                    bg: 'teal.50',
                    color: 'teal.600',
                    _hover: { bg: 'teal.100' },
                },
            },
        },
    },
})

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body style={{ margin: 0 }}>
                <ChakraProvider theme={theme}>
                    {children}
                </ChakraProvider>
            </body>
        </html>
    )
}
