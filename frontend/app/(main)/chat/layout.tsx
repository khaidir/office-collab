'use client'

import {
    Box,
    Flex,
    VStack,
    HStack,
    Text,
    IconButton,
    Avatar,
    Input,
    Badge,
    Popover,
    PopoverTrigger,
    PopoverContent,
    PopoverHeader,
    PopoverBody,
    PopoverArrow,
    PopoverCloseButton,
    Button,
    useDisclosure,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    FormControl,
    FormLabel,
    Heading,
    InputGroup,
    InputLeftElement,
    Divider,
} from '@chakra-ui/react'
import { Bell, Plus, Search, Settings, Users, Filter, MessageSquare, Twitter, Instagram, Pin, MessageCircle, MoreHorizontal, Check } from 'lucide-react'
import { useState } from 'react'
import { useChat } from '@/context/ChatContext'
import { useRouter, usePathname } from 'next/navigation'

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    const {
        user, contacts, groups, onlineUsers, notifications,
        setNotifications, setSelectedChat, selectedChat,
        handleCreateGroup, typingUsers, lastMessages, unreadCounts, markAsRead
    } = useChat()
    const router = useRouter()
    const pathname = usePathname()

    // Determine if we are in groups/channels mode
    const isGroupsMode = pathname.includes('/chat/groups')

    const { isOpen: isGroupOpen, onOpen: onGroupOpen, onClose: onGroupClose } = useDisclosure()
    const [newGroupName, setNewGroupName] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const { isOpen: isNotifyOpen, onOpen: onNotifyOpen, onClose: onNotifyClose } = useDisclosure()

    const [activeTab, setActiveTab] = useState('All')
    const tabs = ['All', 'Unsigned', 'Assigned', 'Resolved']

    const formatLastMessageTime = (dateStr?: string) => {
        if (!dateStr) return "";
        const date = new Date(dateStr);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    const filteredContacts = contacts.filter(c =>
        c.username?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const filteredGroups = groups.filter(g =>
        g.name?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const handleChatClick = (item: any, isGroup: boolean) => {
        setSelectedChat({ ...item, isGroup })
        markAsRead(item.id)
        if (isGroup) {
            router.push(`/chat/groups/${item.id}`)
        } else {
            router.push(`/chat/${item.id}`)
        }
    }

    const handleNotificationClick = (notif: any) => {
        if (notif.isUnreadChat) {
            const isGroup = !!notif.group_id;
            const targetId = notif.group_id || notif.sender_id;
            const chat = (isGroup ? groups : contacts).find(c => String(c.id) === String(targetId));
            if (chat) {
                handleChatClick(chat, isGroup);
            }
        }
        onNotifyClose();
    }

    return (
        <Flex h="full">
            {/* Chat Sidebar */}
            <Box
                w={{ base: pathname === '/chat' || pathname === '/chat/groups' ? "full" : "0", md: "340px" }}
                h="full"
                bg="white"
                borderRight="1px solid"
                borderColor="gray.100"
                display={{ base: pathname === '/chat' || pathname === '/chat/groups' ? "block" : "none", md: "block" }}
                overflow="hidden"
            >
                <VStack align="stretch" spacing={0} h="full">
                    {/* Modern Sidebar Header */}
                    <Box pt={6}>
                        {/* Admin Panel Style Title */}
                        <Box px={6} pb={4}>
                            <HStack justify="space-between" align="center">
                                <Heading size="md" fontWeight="800" letterSpacing="tight" color="gray.800">
                                    {isGroupsMode ? "Channels" : "Direct Messages"}
                                </Heading>
                                <HStack spacing={2}>
                                    <Popover isOpen={isNotifyOpen} onOpen={onNotifyOpen} onClose={onNotifyClose}>
                                        <PopoverTrigger>
                                            <Box position="relative">
                                                <IconButton
                                                    aria-label="Notifications"
                                                    icon={<Bell size={18} />}
                                                    variant="ghost"
                                                    color="gray.400"
                                                    size="sm"
                                                    borderRadius="lg"
                                                />
                                                {notifications.length > 0 && (
                                                    <Badge
                                                        position="absolute"
                                                        top="-1px"
                                                        right="-1px"
                                                        colorScheme="red"
                                                        borderRadius="full"
                                                        px={1}
                                                        fontSize="8px"
                                                    >
                                                        {notifications.length}
                                                    </Badge>
                                                )}
                                            </Box>
                                        </PopoverTrigger>
                                        <PopoverContent w="300px" borderRadius="xl" shadow="2xl">
                                            <PopoverArrow />
                                            <PopoverHeader borderBottomWidth="0" pt={4} px={4}>
                                                <HStack justify="space-between">
                                                    <Text fontWeight="800" fontSize="sm">Notifications</Text>
                                                    <Button
                                                        size="xs"
                                                        variant="ghost"
                                                        onClick={() => setNotifications([])}
                                                        fontSize="10px"
                                                    >
                                                        Clear all
                                                    </Button>
                                                </HStack>
                                            </PopoverHeader>
                                            <PopoverBody maxH="400px" overflowY="auto" px={0}>
                                                {notifications.length === 0 ? (
                                                    <VStack py={8} spacing={2}>
                                                        <Box bg="gray.50" p={3} borderRadius="full">
                                                            <Bell size={20} color="#CBD5E0" />
                                                        </Box>
                                                        <Text color="gray.400" fontSize="xs">No new notifications</Text>
                                                    </VStack>
                                                ) : (
                                                    <VStack align="stretch" spacing={0}>
                                                        {notifications.map((notif: any) => (
                                                            <Box
                                                                key={notif.id}
                                                                p={4}
                                                                borderBottom="1px solid"
                                                                borderColor="gray.50"
                                                                cursor="pointer"
                                                                _hover={{ bg: 'gray.50' }}
                                                                onClick={() => handleNotificationClick(notif)}
                                                            >
                                                                <HStack spacing={3} align="start">
                                                                    <Box pt={1}>
                                                                        <MessageSquare size={14} color="#3182ce" />
                                                                    </Box>
                                                                    <VStack align="start" spacing={0}>
                                                                        <Text fontSize="xs" fontWeight="700" color="gray.800">
                                                                            {notif.sender_name || 'System'}
                                                                        </Text>
                                                                        <Text fontSize="xs" fontWeight="500" color="gray.600" noOfLines={2}>
                                                                            {notif.content}
                                                                        </Text>
                                                                        <Text fontSize="10px" color="gray.400" mt={1}>Just now</Text>
                                                                    </VStack>
                                                                </HStack>
                                                            </Box>
                                                        ))}
                                                    </VStack>
                                                )}
                                            </PopoverBody>
                                        </PopoverContent>
                                    </Popover>
                                    <IconButton
                                        aria-label="Settings"
                                        icon={<Settings size={18} />}
                                        variant="ghost"
                                        color="gray.400"
                                        size="sm"
                                        borderRadius="lg"
                                    />
                                    {isGroupsMode && (
                                        <IconButton
                                            aria-label="New Group"
                                            icon={<Plus size={18} />}
                                            bg="blue.600"
                                            color="white"
                                            onClick={onGroupOpen}
                                            borderRadius="lg"
                                            size="sm"
                                            _hover={{ bg: 'blue.700' }}
                                        />
                                    )}
                                </HStack>
                            </HStack>
                        </Box>

                        {/* Tabs */}
                        <HStack spacing={0} px={2} borderBottom="1px solid" borderColor="gray.100">
                            {tabs.map(tab => (
                                <Box
                                    key={tab}
                                    px={4}
                                    py={3}
                                    cursor="pointer"
                                    position="relative"
                                    onClick={() => setActiveTab(tab)}
                                >
                                    <Text
                                        fontSize="sm"
                                        fontWeight="600"
                                        color={activeTab === tab ? "blue.600" : "gray.500"}
                                        transition="color 0.2s"
                                    >
                                        {tab}
                                    </Text>
                                    {activeTab === tab && (
                                        <Box
                                            position="absolute"
                                            bottom="0"
                                            left="0"
                                            right="0"
                                            h="2px"
                                            bg="blue.600"
                                        />
                                    )}
                                </Box>
                            ))}
                        </HStack>

                        <Box px={4} py={4}>
                            <HStack spacing={3}>
                                <InputGroup size="md">
                                    <InputLeftElement pointerEvents="none" h="full" pl={1}>
                                        <Search size={18} color="gray.400" />
                                    </InputLeftElement>
                                    <Input
                                        placeholder="Search by name"
                                        bg="gray.50"
                                        border="none"
                                        borderRadius="lg"
                                        h="42px"
                                        fontSize="sm"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        _placeholder={{ color: 'gray.400' }}
                                        _focus={{
                                            bg: 'gray.100',
                                        }}
                                    />
                                </InputGroup>
                                <IconButton
                                    aria-label="Filter"
                                    icon={<Filter size={18} />}
                                    variant="ghost"
                                    bg="gray.50"
                                    color="gray.600"
                                    borderRadius="lg"
                                    h="42px"
                                    w="42px"
                                />
                            </HStack>
                        </Box>
                    </Box>

                    {/* Scrollable list */}
                    <Box
                        flex={1}
                        overflowY="auto"
                        px={0}
                        pt={0}
                        css={{
                            '&::-webkit-scrollbar': {
                                width: '4px',
                            },
                            '&::-webkit-scrollbar-track': {
                                width: '4px',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: '#E2E8F0',
                                borderRadius: '24px',
                            },
                        }}
                    >
                        <VStack align="stretch" spacing={6} py={4}>
                            {/* Online Now Section */}
                            <Box px={6}>
                                <HStack justify="space-between" mb={4}>
                                    <Text fontSize="14px" fontWeight="700" color="gray.400">Online Now</Text>
                                    <Text fontSize="12px" fontWeight="700" color="gray.300" cursor="pointer">See All</Text>
                                </HStack>
                                <HStack spacing={4} overflowX="auto" pb={2} css={{ '&::-webkit-scrollbar': { display: 'none' } }}>
                                    {contacts.filter(c => onlineUsers[c.id]).map(c => (
                                        <Box key={c.id} position="relative" cursor="pointer" onClick={() => handleChatClick(c, false)}>
                                            <Avatar size="md" name={c.username} src={`https://i.pravatar.cc/150?u=${c.id}`} />
                                            <Box
                                                position="absolute" bottom="2px" right="2px"
                                                w={3} h={3} bg="green.400" borderRadius="full"
                                                border="2px solid white"
                                            />
                                        </Box>
                                    ))}
                                    {/* Mock online visitors if none are online */}
                                    {contacts.filter(c => onlineUsers[c.id]).length === 0 && [1, 2, 3, 4, 5].map(i => (
                                        <Box key={i} position="relative">
                                            <Avatar size="md" src={`https://i.pravatar.cc/150?u=mock${i}`} />
                                            <Box
                                                position="absolute" bottom="2px" right="2px"
                                                w={3} h={3} bg="green.400" borderRadius="full"
                                                border="2px solid white"
                                            />
                                        </Box>
                                    ))}
                                </HStack>
                            </Box>

                            {/* Pinned Messages Section */}
                            <Box>
                                <HStack px={6} spacing={2} mb={2}>
                                    <Pin size={14} color="#CBD5E0" />
                                    <Text fontSize="14px" fontWeight="700" color="gray.400">Pinned Message</Text>
                                </HStack>
                                <VStack align="stretch" spacing={0}>
                                    {(isGroupsMode ? filteredGroups : filteredContacts).slice(0, 2).map((item, idx) => {
                                        const isSelected = pathname.includes(item.id);
                                        const typingUser = typingUsers[item.id];
                                        const lastMsg = lastMessages[item.id];
                                        const unreadCount = unreadCounts[item.id] || 0;

                                        return (
                                            <HStack
                                                key={item.id}
                                                px={6} py={4}
                                                spacing={4}
                                                cursor="pointer"
                                                bg={isSelected ? "blue.50/50" : "transparent"}
                                                transition="all 0.2s"
                                                onClick={() => handleChatClick(item, isGroupsMode)}
                                                _hover={{ bg: isSelected ? "blue.50/50" : "gray.50" }}
                                            >
                                                <Avatar size="md" name={item.username || item.name} src={!item.isGroup ? `https://i.pravatar.cc/150?u=${item.id}` : undefined} />
                                                <VStack align="start" spacing={0} flex={1}>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontWeight="800" fontSize="15px" color="gray.800" noOfLines={1}>
                                                            {item.username || item.name}
                                                        </Text>
                                                        <Text fontSize="12px" color="gray.400">
                                                            {lastMsg ? formatLastMessageTime(lastMsg.created_at) : "08.40 AM"}
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="13px" fontWeight="600" color={typingUser ? "green.400" : "gray.400"} noOfLines={1}>
                                                            {typingUser ? `${typingUser} is Typing...` : (lastMsg?.content || "No messages yet")}
                                                        </Text>
                                                        {unreadCount > 0 && (
                                                            <Badge bg="red.500" color="white" borderRadius="full" px={1.5} py={0.5} fontSize="10px">{unreadCount}</Badge>
                                                        )}
                                                        {lastMsg && lastMsg.sender_id === user?.id && (
                                                            <HStack spacing={-1}>
                                                                <Check size={14} color="#3182CE" strokeWidth={3} />
                                                                <Check size={14} color="#3182CE" strokeWidth={3} style={{ marginLeft: '-8px' }} />
                                                            </HStack>
                                                        )}
                                                    </HStack>
                                                </VStack>
                                            </HStack>
                                        );
                                    })}
                                </VStack>
                            </Box>

                            {/* All Messages Section */}
                            <Box>
                                <HStack px={6} spacing={2} mb={2}>
                                    <MessageCircle size={14} color="#CBD5E0" />
                                    <Text fontSize="14px" fontWeight="700" color="gray.400">All Message</Text>
                                </HStack>
                                <VStack align="stretch" spacing={0}>
                                    {(isGroupsMode ? filteredGroups : filteredContacts).slice(2).map((item, idx) => {
                                        const isSelected = pathname.includes(item.id);
                                        const typingUser = typingUsers[item.id];
                                        const lastMsg = lastMessages[item.id];
                                        const unreadCount = unreadCounts[item.id] || 0;

                                        return (
                                            <HStack
                                                key={item.id}
                                                px={6} py={4}
                                                spacing={4}
                                                cursor="pointer"
                                                bg={isSelected ? "blue.50/50" : "transparent"}
                                                transition="all 0.2s"
                                                onClick={() => handleChatClick(item, isGroupsMode)}
                                                _hover={{ bg: isSelected ? "blue.50/50" : "gray.50" }}
                                            >
                                                <Avatar size="md" name={item.username || item.name} src={!item.isGroup ? `https://i.pravatar.cc/150?u=${item.id}` : undefined} />
                                                <VStack align="start" spacing={0} flex={1}>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontWeight="800" fontSize="15px" color="gray.800" noOfLines={1}>
                                                            {item.username || item.name}
                                                        </Text>
                                                        <Text fontSize="12px" color="gray.400">
                                                            {lastMsg ? formatLastMessageTime(lastMsg.created_at) : "08.39 AM"}
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="13px" fontWeight="600" color={typingUser ? "green.400" : "gray.400"} noOfLines={1}>
                                                            {typingUser ? `${typingUser} is Typing...` : (lastMsg?.content || "No messages yet")}
                                                        </Text>
                                                        {unreadCount > 0 && (
                                                            <Badge bg="red.500" color="white" borderRadius="full" px={1.5} py={0.5} fontSize="10px">{unreadCount}</Badge>
                                                        )}
                                                        {lastMsg && lastMsg.sender_id === user?.id && (
                                                            <HStack spacing={-1}>
                                                                <Check size={14} color="#3182CE" strokeWidth={3} />
                                                                <Check size={14} color="#3182CE" strokeWidth={3} style={{ marginLeft: '-8px' }} />
                                                            </HStack>
                                                        )}
                                                    </HStack>
                                                </VStack>
                                            </HStack>
                                        );
                                    })}
                                </VStack>
                            </Box>
                        </VStack>
                    </Box>

                    <Box px={4} py={3} borderTop="1px solid" borderColor="gray.50">
                        <HStack spacing={2.5} p={2.5} borderRadius="xl" cursor="pointer" _hover={{ bg: 'gray.50' }}>
                            <Settings size={16} color="gray.400" />
                            <Text fontSize="xs" fontWeight="700" color="gray.500">Preferences</Text>
                        </HStack>
                    </Box>
                </VStack>
            </Box>

            {/* Content Area */}
            <Box flex={1} bg="gray.50">
                {children}
            </Box>

            {/* Create Group Modal */}
            <Modal isOpen={isGroupOpen} onClose={onGroupClose}>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent borderRadius="3xl" p={4} shadow="2xl">
                    <ModalHeader fontWeight="900" letterSpacing="tight">Create New Channel</ModalHeader>
                    <ModalBody>
                        <FormControl>
                            <FormLabel fontSize="xs" fontWeight="800" color="gray.400" letterSpacing="widest">CHANNEL NAME</FormLabel>
                            <Input
                                placeholder="e.g. general, projekt-x"
                                bg="gray.50"
                                border="none"
                                h="50px"
                                borderRadius="xl"
                                value={newGroupName}
                                onChange={(e) => setNewGroupName(e.target.value)}
                            />
                        </FormControl>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="ghost" mr={3} onClick={onGroupClose} borderRadius="xl">Cancel</Button>
                        <Button
                            bg="teal.500"
                            color="white"
                            borderRadius="xl"
                            _hover={{ bg: 'teal.600' }}
                            onClick={() => {
                                handleCreateGroup(newGroupName)
                                setNewGroupName('')
                                onGroupClose()
                            }}
                        >
                            Create Channel
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Flex>
    );
}
