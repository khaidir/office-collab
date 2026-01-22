'use client'

import { Flex, Box } from '@chakra-ui/react'
import { ChatProvider, useChat } from '@/context/ChatContext'
import NavigationRail from '@/components/NavigationRail'

function MainLayoutContent({ children }: { children: React.ReactNode }) {
    const { user, handleLogout } = useChat()

    return (
        <Flex h="100vh" bg="gray.50" p={0} overflow="hidden">
            <NavigationRail user={user} handleLogout={handleLogout} />
            <Box flex={1} h="full" bg="white" overflow="hidden">
                {children}
            </Box>
        </Flex>
    )
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
    return (
        <ChatProvider>
            <MainLayoutContent>
                {children}
            </MainLayoutContent>
        </ChatProvider>
    )
}
