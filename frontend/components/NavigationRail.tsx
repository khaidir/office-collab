'use client'

import { VStack, Box, Text, Tooltip, IconButton, Avatar } from '@chakra-ui/react'
import {
    LayoutDashboard, Users, MessageSquare, Contact, Briefcase, Columns,
    Settings, ShieldCheck, User, LogOut
} from 'lucide-react'
import { useRouter, usePathname } from 'next/navigation'

const NavItem = ({ icon: Icon, label, isActive, onClick }: any) => (
    <Tooltip label={label} placement="right" hasArrow>
        <Box position="relative" w="full" display="flex" justifyContent="center" py={1.5}>
            {isActive && (
                <Box
                    position="absolute"
                    left="0"
                    top="50%"
                    transform="translateY(-50%)"
                    w="5px"
                    h="36px"
                    bg="blue.500"
                    borderRadius="0 10px 10px 0"
                />
            )}
            <IconButton
                aria-label={label}
                icon={<Icon size={24} strokeWidth={1.5} />}
                variant="ghost"
                color={isActive ? "teal.600" : "gray.400"}
                bg={isActive ? "teal.50" : "transparent"}
                onClick={onClick}
                size="lg"
                h="54px"
                w="54px"
                borderRadius="18px"
                _hover={{
                    bg: isActive ? "teal.50" : "gray.50",
                    color: isActive ? "teal.600" : "gray.600",
                }}
                transition="all 0.2s"
            />
        </Box>
    </Tooltip>
)

const AccountNavItem = ({ user, isActive, onClick }: any) => (
    <Tooltip label="Account Settings" placement="right" hasArrow>
        <Box
            onClick={onClick}
            cursor="pointer"
            p="2px"
            mb={6}
            borderRadius="full"
            transition="all 0.2s"
            _hover={{ transform: 'scale(1.1)' }}
        >
            <Avatar size="sm" name={user?.username} src={user?.avatar} borderRadius="full" bg="#E2E8F0" color="#718096" fontWeight="bold" />
        </Box>
    </Tooltip>
)

export default function NavigationRail({ user, handleLogout }: any) {
    const router = useRouter()
    const pathname = usePathname()

    const navItems = [
        { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", active: pathname === "/dashboard" },
        { icon: MessageSquare, label: "Direct Message", path: "/chat", active: pathname === "/chat" || (pathname.startsWith("/chat/") && !pathname.startsWith("/chat/groups")) },
        { icon: Users, label: "Channels", path: "/chat/groups", active: pathname.startsWith("/chat/groups") },
        { icon: Contact, label: "Contacts", path: "/chat/contacts", active: pathname === "/chat/contacts" },
        { icon: Briefcase, label: "Projects", path: "/chat/projects", active: pathname === "/chat/projects" },
        { icon: Columns, label: "Issues", path: "/chat/issues", active: pathname === "/chat/issues" },
        { icon: Settings, label: "Settings", path: "/chat/settings", active: pathname === "/chat/settings" },
        { icon: ShieldCheck, label: "Admin", path: "/chat/admin", active: pathname === "/chat/admin" },
    ]

    return (
        <VStack
            w="80px"
            bg="white"
            py={6}
            spacing={0}
            display={{ base: "none", md: "flex" }}
            justify="space-between"
            align="center"
            h="full"
            borderRight="1px solid"
            borderColor="gray.100"
        >
            <VStack spacing={4} align="center" w="full">
                <Box mb={8}>
                    <Box
                        boxSize="48px"
                        bgGradient="linear(to-br, #4299E1, #3182CE)"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        shadow="lg"
                        cursor="pointer"
                        onClick={() => router.push('/chat/dashboard')}
                    >
                        <Text color="white" fontWeight="900" fontSize="xl">P</Text>
                    </Box>
                </Box>

                <VStack spacing={1} w="full">
                    {navItems.map((item) => (
                        <NavItem
                            key={item.label}
                            icon={item.icon}
                            label={item.label}
                            isActive={item.active}
                            onClick={() => router.push(item.path)}
                        />
                    ))}
                </VStack>
            </VStack>

            <VStack spacing={2} align="center" w="full">
                <NavItem
                    icon={User}
                    label="Profile"
                    isActive={pathname === "/profile"}
                    onClick={() => router.push("/profile")}
                />
                <AccountNavItem
                    user={user}
                    isActive={pathname === "/account"}
                    onClick={() => router.push("/account")}
                />
                <NavItem icon={LogOut} label="Logout" colorScheme="red" onClick={handleLogout} />
            </VStack>
        </VStack>
    )
}
