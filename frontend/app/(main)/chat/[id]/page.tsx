'use client'

import { useEffect, useState, useRef, ChangeEvent } from 'react'
import axios from 'axios'
import {
    Box,
    Flex,
    VStack,
    HStack,
    Text,
    Input,
    IconButton,
    Avatar,
    useToast,
    Tooltip,
    Spacer,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    MenuDivider,
    Portal,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    useDisclosure,
    Button,
} from '@chakra-ui/react'
import {
    Send, Paperclip, Search, MoreHorizontal, Copy, Pin, Forward, Clock, Trash2, CornerUpLeft,
    Bold, Italic, Strikethrough, Heading, Type, Link, Code, Quote, List, ListOrdered, Smile,
    Flame, Bookmark, LayoutGrid, AtSign, MessageSquare, BellOff, CheckCircle, Bell, Anchor, Link2, Check
} from 'lucide-react'
import { useChat } from '@/context/ChatContext'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams } from 'next/navigation'

const MotionBox = motion(Box)

const ForwardModal = ({ isOpen, onClose, message, onForward }: { isOpen: boolean, onClose: () => void, message: any, onForward: (chat: any) => void }) => {
    const { contacts, groups } = useChat();
    const [search, setSearch] = useState('');

    const filtered = [...contacts, ...groups].filter(chat =>
        (chat.name || chat.username || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="sm">
            <ModalOverlay backdropFilter="blur(4px)" />
            <ModalContent borderRadius="20px" shadow="2xl">
                <ModalHeader fontSize="16px" fontWeight="900" textAlign="center" pt={6}>FORWARD MESSAGE</ModalHeader>
                <ModalCloseButton top={4} right={4} />
                <ModalBody pb={8} px={6}>
                    <Input
                        placeholder="Search favorites..."
                        mb={4}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        borderRadius="12px"
                        bg="gray.50"
                        border="none"
                        fontSize="14px"
                        _focus={{ bg: 'white', shadow: 'sm' }}
                    />
                    <VStack align="stretch" maxH="350px" overflowY="auto" spacing={1} sx={{
                        '&::-webkit-scrollbar': { width: '4px' },
                        '&::-webkit-scrollbar-thumb': { background: 'gray.200', borderRadius: 'full' },
                    }}>
                        {filtered.map(chat => (
                            <HStack
                                key={chat.id}
                                p={3}
                                borderRadius="12px"
                                cursor="pointer"
                                transition="all 0.2s"
                                _hover={{ bg: 'teal.50' }}
                                onClick={() => {
                                    onForward(chat);
                                    onClose();
                                }}
                            >
                                <Avatar size="sm" name={chat.name || chat.username} borderRadius="10px" />
                                <VStack align="start" spacing={0}>
                                    <Text fontWeight="800" fontSize="13px" color="gray.700">{chat.name || chat.username}</Text>
                                    <Text fontSize="10px" fontWeight="700" color="gray.400" letterSpacing="0.5px">
                                        {chat.isGroup ? 'GROUP' : 'CONTACT'}
                                    </Text>
                                </VStack>
                                <Spacer />
                                <IconButton
                                    icon={<Forward size={14} />}
                                    size="xs"
                                    variant="ghost"
                                    colorScheme="teal"
                                    aria-label="Forward"
                                />
                            </HStack>
                        ))}
                    </VStack>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm }: { isOpen: boolean, onClose: () => void, onConfirm: () => void }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="xs">
            <ModalOverlay backdropFilter="blur(8px) grayscale(50%)" bg="blackAlpha.600" />
            <ModalContent borderRadius="24px" p={2} shadow="dark-lg">
                <ModalBody pt={8} pb={6} px={6}>
                    <VStack spacing={4}>
                        <Box p={4} bg="red.50" borderRadius="full" color="red.500">
                            <Trash2 size={32} />
                        </Box>
                        <VStack spacing={1}>
                            <Text fontWeight="900" fontSize="18px" color="gray.800">Delete Message?</Text>
                            <Text fontSize="14px" color="gray.500" textAlign="center" fontWeight="500">
                                This action cannot be undone. The message will be removed for everyone.
                            </Text>
                        </VStack>
                        <VStack w="full" spacing={2} pt={2}>
                            <Button
                                w="full"
                                h="50px"
                                bg="red.500"
                                color="white"
                                borderRadius="16px"
                                fontWeight="800"
                                _hover={{ bg: 'red.600', shadow: 'md' }}
                                _active={{ transform: 'scale(0.98)' }}
                                onClick={() => {
                                    onConfirm();
                                    onClose();
                                }}
                            >
                                Delete for everyone
                            </Button>
                            <Button
                                w="full"
                                h="50px"
                                variant="ghost"
                                color="gray.500"
                                borderRadius="16px"
                                fontWeight="800"
                                _hover={{ bg: 'gray.50' }}
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                        </VStack>
                    </VStack>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

const MessageActions = ({ message, onCopy, onPin, onReaction, onCopyLink, onReply, onForward, onDelete }: {
    message: any,
    onCopy: () => void,
    onPin: () => void,
    onReaction: (emoji: string) => void,
    onCopyLink: () => void,
    onReply: () => void,
    onForward: () => void,
    onDelete: () => void
}) => {
    const toast = useToast();

    return (
        <Menu isLazy>
            {({ isOpen }) => (
                <HStack
                    className="message-actions"
                    position="absolute"
                    top={isOpen ? "-12px" : "-16px"}
                    right="24px"
                    bg="white"
                    shadow="0 4px 12px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)"
                    borderRadius="10px"
                    px={1}
                    py={0.5}
                    spacing={0.5}
                    opacity={isOpen ? 1 : 0}
                    transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
                    zIndex={10}
                    _groupHover={{ opacity: 1, top: "-12px" }}
                >
                    <IconButton
                        aria-label="Reaction"
                        icon={<Flame size={14} />}
                        size="sm"
                        variant="ghost"
                        color="orange.400"
                        minW="32px" h="32px"
                        _hover={{ bg: 'orange.50' }}
                        onClick={() => onReaction('🔥')}
                    />
                    <IconButton
                        aria-label="Reply"
                        icon={<CornerUpLeft size={14} />}
                        size="sm"
                        variant="ghost"
                        color="gray.500"
                        minW="32px" h="32px"
                        _hover={{ bg: 'gray.50', color: 'teal.500' }}
                        onClick={onReply}
                    />
                    <IconButton aria-label="Emoji" icon={<Smile size={14} />} size="sm" variant="ghost" color="gray.500" minW="32px" h="32px" />
                    <IconButton aria-label="Bookmark" icon={<Bookmark size={14} />} size="sm" variant="ghost" color="gray.500" minW="32px" h="32px" />
                    <IconButton aria-label="Threads" icon={<LayoutGrid size={14} />} size="sm" variant="ghost" color="gray.500" minW="32px" h="32px" />

                    <MenuButton
                        as={IconButton}
                        aria-label="More"
                        icon={<MoreHorizontal size={14} />}
                        size="sm"
                        variant="ghost"
                        color="gray.500"
                        minW="32px"
                        h="32px"
                    />
                    <Portal>
                        <MenuList
                            shadow="xl"
                            border="1px solid"
                            borderColor="gray.100"
                            py={2}
                            borderRadius="xl"
                            fontSize="14px"
                            fontWeight="500"
                            color="gray.700"
                            zIndex={100}
                        >
                            <MenuItem icon={<Forward size={16} />} py={2.5} onClick={onForward}>Forward</MenuItem>
                            <MenuItem icon={<MessageSquare size={16} />} py={2.5}>Unfollow thread</MenuItem>
                            <MenuItem icon={<CheckCircle size={16} />} py={2.5}>Mark as Unread</MenuItem>
                            <MenuItem icon={<Bell size={16} />} py={2.5}>Remind</MenuItem>
                            <MenuItem icon={<Bookmark size={16} />} py={2.5}>Save Message</MenuItem>
                            <MenuItem icon={<Anchor size={16} />} py={2.5} onClick={onPin}>
                                {message.is_pinned ? "Unpin from Channel" : "Pin to Channel"}
                            </MenuItem>
                            <MenuItem icon={<Link2 size={16} />} py={2.5} onClick={onCopyLink}>Copy Link</MenuItem>
                            <MenuDivider />
                            <MenuItem icon={<Copy size={16} />} py={2.5} onClick={onCopy}>Copy Text</MenuItem>
                            <MenuItem icon={<Trash2 size={16} />} py={2.5} color="red.500" onClick={onDelete}>Delete Message</MenuItem>
                        </MenuList>
                    </Portal>
                </HStack>
            )}
        </Menu>
    );
};

export default function ChatWindow() {
    const { id } = useParams()
    const {
        user, selectedChat, setSelectedChat, contacts, groups,
        messages, sendMessage, onlineUsers, setMessages, forwardMessage,
        sendTyping, typingUsers
    } = useChat()
    const [input, setInput] = useState('')
    const [replyingTo, setReplyingTo] = useState<any>(null)
    const [forwardingMsg, setForwardingMsg] = useState<any>(null)
    const [deletingMsgId, setDeletingMsgId] = useState<string | null>(null)
    const { isOpen: isForwardOpen, onOpen: onForwardOpen, onClose: onForwardClose } = useDisclosure()
    const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure()
    const inputRef = useRef<HTMLInputElement>(null)
    const scrollRef = useRef<HTMLDivElement>(null)
    const toast = useToast()

    const renderMessageContent = (content: string) => {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const urls = content.match(urlRegex);

        let displayContent = content;
        const formatted = displayContent
            .replace(/(@[~\w\s]+)/g, '<span style="color: #25D366; font-weight: 700; cursor: pointer;">$1</span>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');

        return (
            <VStack align="stretch" spacing={2}>
                <Box
                    wordBreak="break-word"
                    fontSize="15px"
                    fontWeight="400"
                    lineHeight="1.4"
                    color="gray.900"
                    dangerouslySetInnerHTML={{ __html: formatted }}
                />
                {urls && urls.map((url, index) => (
                    <LinkPreview key={index} url={url} />
                ))}
            </VStack>
        );
    };

    const handlePinMessage = async (msgId: string) => {
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            await axios.post(`${apiBase}/messages/pin`, { message_id: msgId })
            setMessages(prev => prev.map(m => m.id === msgId ? { ...m, is_pinned: !m.is_pinned } : m))
            toast({ title: 'Pin updated', status: 'success', duration: 2000, position: 'top-right', isClosable: true })
        } catch (err) {
            toast({ title: 'Error toggling pin', status: 'error' })
        }
    }

    const handleReaction = async (msgId: string, emoji: string) => {
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            await axios.post(`${apiBase}/messages/reaction`, { message_id: msgId, user_id: user?.id, emoji })

            // Optimistic update
            setMessages(prev => prev.map(m => {
                if (m.id !== msgId) return m;

                let reactions = [...(m.reactions || [])];
                const rIdx = reactions.findIndex(r => r.emoji === emoji);

                if (rIdx > -1) {
                    const userIDs = [...reactions[rIdx].user_ids];
                    const uIdx = userIDs.indexOf(user?.id || '');
                    if (uIdx > -1) {
                        userIDs.splice(uIdx, 1);
                    } else {
                        userIDs.push(user?.id || '');
                    }

                    if (userIDs.length === 0) {
                        reactions.splice(rIdx, 1);
                    } else {
                        reactions[rIdx] = { ...reactions[rIdx], user_ids: userIDs };
                    }
                } else {
                    reactions.push({ emoji, user_ids: [user?.id || ''] });
                }

                return { ...m, reactions };
            }));
        } catch (err) {
            console.error(err)
        }
    }

    const handleDeleteMessage = async (msgId: string) => {
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            await axios.delete(`${apiBase}/messages/${msgId}`, {
                params: { user_id: user?.id }
            })
            setMessages(prev => prev.filter(m => m.id !== msgId))
            toast({ title: 'Message deleted', status: 'success', duration: 1500 })
        } catch (err) {
            toast({ title: 'Error deleting message', status: 'error' })
        }
    }

    useEffect(() => {
        if (!id) return
        const chat = contacts.find(c => c.id === id) || groups.find(g => g.id === id)
        if (chat) {
            setSelectedChat({ ...chat, isGroup: !!groups.find(g => g.id === id) })
        }
    }, [id, contacts, groups])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = () => {
        if (!input.trim()) return

        let messageContent = input;
        if (replyingTo) {
            // Logic for reply - usually backend supports reply_to_id
            // For now, we prepend or format as requested if backend doesn't support it yet
            sendMessage(input, replyingTo.id) // Assuming sendMessage can take a second param
        } else {
            sendMessage(input)
        }

        setInput('')
        setReplyingTo(null)
    }

    const LinkPreview = ({ url }: { url: string }) => {
        // Mocked meta data for visual demonstration as requested
        // In real app, this would be fetched from backend or a server-side route
        const isImage = url.match(/\.(jpeg|jpg|gif|png)$/) != null;

        return (
            <Box
                mt={2}
                borderRadius="12px"
                bg="blackAlpha.50"
                border="1px solid"
                borderColor="blackAlpha.100"
                overflow="hidden"
                cursor="pointer"
                transition="all 0.2s"
                _hover={{ bg: "blackAlpha.100" }}
                onClick={() => window.open(url, '_blank')}
            >
                {isImage ? (
                    <img src={url} alt="preview" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} />
                ) : (
                    <Flex p={3} gap={3} align="center">
                        <Box p={2} bg="white" borderRadius="lg" shadow="sm">
                            <Link2 size={16} color="teal" />
                        </Box>
                        <VStack align="start" spacing={0} overflow="hidden">
                            <Text fontSize="12px" fontWeight="800" color="teal.600" isTruncated>
                                {new URL(url).hostname}
                            </Text>
                            <Text fontSize="11px" color="gray.500" noOfLines={1}>
                                {url}
                            </Text>
                        </VStack>
                    </Flex>
                )}
            </Box>
        );
    };

    if (!selectedChat) return null

    return (
        <Flex direction="column" h="full" bg="gray.50" position="relative">
            {/* Soft Modern Header - Floating Style */}
            <Flex
                px={8} py={4} bg="white" borderBottom="1px solid" borderColor="gray.100"
                align="center" justify="space-between" zIndex={10}
                shadow="sm"
            >
                <HStack spacing={4}>
                    <Box position="relative">
                        <Avatar size="sm" name={selectedChat.name || selectedChat.username} borderRadius="10px" shadow="sm" bg="red.500" color="white" />
                        {onlineUsers[selectedChat.id] && (
                            <Box position="absolute" bottom="-2px" right="-2px" w={3.5} h={3.5} bg="green.400" borderRadius="full" border="2.5px solid white" />
                        )}
                    </Box>
                    <VStack align="start" spacing={0}>
                        <Text fontWeight="900" fontSize="16px" color="gray.800" letterSpacing="tight">
                            {selectedChat.name || selectedChat.username}
                        </Text>
                        {typingUsers[selectedChat.id] ? (
                            <Text fontSize="10px" fontWeight="800" color="green.500" letterSpacing="1px">
                                {typingUsers[selectedChat.id]} IS TYPING...
                            </Text>
                        ) : (
                            <Text fontSize="10px" fontWeight="800" color={onlineUsers[selectedChat.id] ? "green.500" : "gray.400"} letterSpacing="1px">
                                {onlineUsers[selectedChat.id] ? "ONLINE" : "OFFLINE"}
                            </Text>
                        )}
                    </VStack>
                </HStack>
                <HStack spacing={2}>
                    <IconButton aria-label="Search" icon={<Search size={18} />} variant="ghost" color="gray.500" borderRadius="xl" _hover={{ color: 'teal.500', bg: 'teal.50' }} />
                    <IconButton aria-label="Option" icon={<MoreHorizontal size={18} />} variant="ghost" color="gray.500" borderRadius="xl" _hover={{ color: 'teal.500', bg: 'teal.50' }} />
                </HStack>
            </Flex>

            {/* Message Area with Bubble Layout */}
            <Box
                ref={scrollRef}
                flex={1}
                overflowY="auto"
                bg="gray.50"
                backgroundImage="radial-gradient(gray.200 0.5px, transparent 0.5px)"
                backgroundSize="20px 20px"
                sx={{
                    '&::-webkit-scrollbar': { width: '4px' },
                    '&::-webkit-scrollbar-track': { background: 'transparent' },
                    '&::-webkit-scrollbar-thumb': { background: 'gray.200', borderRadius: 'full' },
                }}
            >
                <VStack spacing={0.5} align="stretch" w="full" py={4}>
                    {messages.map((msg, i) => {
                        const isMe = String(msg.sender_id) === String(user?.id);
                        const prevMsg = i > 0 ? messages[i - 1] : null;
                        const isSameSender = prevMsg && String(prevMsg.sender_id) === String(msg.sender_id);
                        const isFirstInDay = !prevMsg || new Date(msg.created_at || '').toDateString() !== new Date(prevMsg.created_at || '').toDateString();

                        const isFirstInGroup = !isSameSender || isFirstInDay;

                        const nextMsg = i < messages.length - 1 ? messages[i + 1] : null;
                        const isNextMsgFirstInDay = nextMsg && new Date(nextMsg.created_at || '').toDateString() !== new Date(msg.created_at || '').toDateString();
                        const isLastInGroup = !nextMsg || String(nextMsg.sender_id) !== String(msg.sender_id) || isNextMsgFirstInDay;

                        return (
                            <VStack key={msg.id || i} align="stretch" spacing={0} mt={isFirstInDay ? 0 : (isFirstInGroup && i !== 0 ? 3 : 0)}>
                                {isFirstInDay && (
                                    <Flex justify="center" my={2}>
                                        <Box bg="white" px={3} py={0.5} borderRadius="full" shadow="sm" border="1px solid" borderColor="gray.100">
                                            <Text fontSize="10px" fontWeight="700" color="gray.500" letterSpacing="0.3px">
                                                {new Date(msg.created_at || '').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </Text>
                                        </Box>
                                    </Flex>
                                )}

                                <Box
                                    position="relative"
                                    px={6}
                                    py="2px"
                                    role="group"
                                    transition="all 0.2s"
                                >
                                    <Flex direction="column" align={isMe ? "flex-end" : "flex-start"} w="full">
                                        <HStack align="flex-start" spacing={3} maxW="80%">
                                            {!isMe && isFirstInGroup && (
                                                <Avatar
                                                    size="sm"
                                                    name={msg.sender_name}
                                                    borderRadius="full"
                                                    w="32px"
                                                    h="32px"
                                                    mt={1}
                                                />
                                            )}
                                            {!isMe && !isFirstInGroup && <Box w="32px" />}

                                            <VStack align={isMe ? "flex-end" : "flex-start"} spacing={1}>
                                                {!isMe && isFirstInGroup && (
                                                    <Text fontWeight="800" fontSize="12px" color="gray.500" mb={-0.5} ml={1}>
                                                        {msg.sender_name}
                                                    </Text>
                                                )}

                                                <Box
                                                    bg={isMe ? "blue.500" : "white"}
                                                    color={isMe ? "white" : "gray.800"}
                                                    px={4}
                                                    py={2}
                                                    borderRadius={isMe ? "18px 18px 2px 18px" : "18px 18px 18px 2px"}
                                                    shadow="sm"
                                                    position="relative"
                                                    border="1px solid"
                                                    borderColor={isMe ? "blue.600" : "gray.100"}
                                                >
                                                    {msg.reply_to && (
                                                        <Box
                                                            bg={isMe ? "blue.600" : "gray.50"}
                                                            p={2}
                                                            borderRadius="lg"
                                                            mb={2}
                                                            borderLeft="3px solid"
                                                            borderColor={isMe ? "whiteAlpha.600" : "blue.400"}
                                                        >
                                                            <Text fontSize="11px" fontWeight="800" color={isMe ? "whiteAlpha.800" : "blue.500"}>
                                                                @{msg.reply_to.sender_name}
                                                            </Text>
                                                            <Text fontSize="12px" color={isMe ? "whiteAlpha.900" : "gray.600"} noOfLines={1}>
                                                                {msg.reply_to.content}
                                                            </Text>
                                                        </Box>
                                                    )}

                                                    {msg.is_forwarded && (
                                                        <HStack spacing={1} mb={1} opacity={0.8}>
                                                            <Forward size={10} />
                                                            <Text fontSize="10px" fontStyle="italic" fontWeight="700">
                                                                FORWARDED
                                                            </Text>
                                                        </HStack>
                                                    )}

                                                    {msg.type === 'file' ? (
                                                        <Box>
                                                            {msg.file_url && (msg.file_url.match(/\.(jpeg|jpg|gif|png)$/) != null) ? (
                                                                <Box borderRadius="8px" overflow="hidden" mb={2}>
                                                                    <img src={msg.file_url} alt={msg.file_name} />
                                                                </Box>
                                                            ) : (
                                                                <HStack p={2} bg="blackAlpha.100" borderRadius="lg" mb={1}>
                                                                    <Paperclip size={14} />
                                                                    <Text fontSize="xs" fontWeight="700" isTruncated>{msg.file_name}</Text>
                                                                </HStack>
                                                            )}
                                                            <Text fontSize="14px">{msg.content}</Text>
                                                        </Box>
                                                    ) : (
                                                        <Box fontSize="14px" fontWeight="500">
                                                            {msg.content}
                                                        </Box>
                                                    )}
                                                </Box>

                                                <HStack spacing={1} align="center" mt={0.5} opacity={0.6}>
                                                    <Text fontSize="10px" fontWeight="700">
                                                        {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}
                                                    </Text>
                                                    {isMe && <Check size={10} strokeWidth={3} />}
                                                </HStack>
                                            </VStack>

                                            {isMe && isFirstInGroup && (
                                                <Avatar
                                                    size="sm"
                                                    name={msg.sender_name}
                                                    borderRadius="full"
                                                    w="32px"
                                                    h="32px"
                                                    mt={1}
                                                />
                                            )}
                                            {isMe && !isFirstInGroup && <Box w="32px" />}
                                        </HStack>

                                        <MessageActions
                                            message={msg}
                                            onPin={() => handlePinMessage(msg.id || '')}
                                            onReaction={(emoji) => handleReaction(msg.id || '', emoji)}
                                            onReply={() => {
                                                setReplyingTo(msg);
                                                inputRef.current?.focus();
                                            }}
                                            onForward={() => {
                                                setForwardingMsg(msg);
                                                onForwardOpen();
                                            }}
                                            onCopyLink={() => {
                                                const link = `${window.location.origin}/chat/${id}?msg=${msg.id}`;
                                                navigator.clipboard.writeText(link);
                                                toast({ title: 'Link copied', status: 'success', duration: 2000 });
                                            }}
                                            onCopy={() => {
                                                navigator.clipboard.writeText(msg.content);
                                                toast({ title: 'Text copied', status: 'info', duration: 1500 });
                                            }}
                                            onDelete={() => {
                                                setDeletingMsgId(msg.id || null);
                                                onDeleteOpen();
                                            }}
                                        />
                                    </Flex>
                                </Box>
                            </VStack>
                        );
                    })}
                </VStack>
            </Box>

            <ForwardModal
                isOpen={isForwardOpen}
                onClose={onForwardClose}
                message={forwardingMsg}
                onForward={(targetChat) => {
                    forwardMessage(forwardingMsg, targetChat);
                    toast({
                        title: 'Message forwarded',
                        status: 'success',
                        duration: 2000,
                        position: 'top'
                    });
                }}
            />

            <DeleteConfirmModal
                isOpen={isDeleteOpen}
                onClose={onDeleteClose}
                onConfirm={() => {
                    if (deletingMsgId) handleDeleteMessage(deletingMsgId);
                }}
            />

            {/* Elegant Modern Input Console */}
            <Box px={8} pb={8} pt={4} bg="white" borderTop="1px solid" borderColor="gray.100" shadow="0 -4px 12px rgba(0,0,0,0.03)">
                <Box border="1px solid" borderColor="gray.200" borderRadius="12px" shadow="sm" transition="all 0.2s" bg="white" _focusWithin={{ shadow: 'md', borderColor: 'teal.300' }}>
                    <AnimatePresence>
                        {replyingTo && (
                            <MotionBox
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                px={4}
                                py={3}
                                borderBottom="1px solid"
                                borderColor="gray.50"
                                bg="teal.50"
                                borderTopRadius="11px"
                                position="relative"
                            >
                                <HStack justify="space-between" align="start">
                                    <HStack spacing={3} overflow="hidden">
                                        <Box w="2px" h="30px" bg="teal.400" borderRadius="full" />
                                        <VStack align="start" spacing={0} overflow="hidden">
                                            <Text fontSize="11px" fontWeight="800" color="teal.600" letterSpacing="0.5px">
                                                Replying to {replyingTo.sender_name}
                                            </Text>
                                            <Text fontSize="13px" color="gray.600" isTruncated maxW="600px">
                                                {replyingTo.content}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <IconButton
                                        aria-label="Cancel Reply"
                                        icon={<Trash2 size={14} />}
                                        size="xs"
                                        variant="ghost"
                                        color="gray.400"
                                        _hover={{ color: 'red.400', bg: 'white' }}
                                        onClick={() => setReplyingTo(null)}
                                    />
                                </HStack>
                            </MotionBox>
                        )}
                    </AnimatePresence>

                    <Box px={5} py={4}>
                        <Input
                            ref={inputRef}
                            placeholder={replyingTo ? "Write your reply..." : "Reply to this thread..."}
                            variant="unstyled"
                            fontSize="15px"
                            fontWeight="500"
                            color="gray.700"
                            _placeholder={{ color: 'gray.300' }}
                            value={input}
                            onChange={(e) => {
                                setInput(e.target.value);
                                sendTyping(false, selectedChat.id);
                            }}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                    </Box>
                    <Flex px={3} py={2} borderTop="1px solid" borderColor="gray.50" align="center" justify="space-between" bg="gray.50/30">
                        <HStack spacing={0.5}>
                            <IconButton aria-label="Bold" icon={<Bold size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Italic" icon={<Italic size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Strikethrough" icon={<Strikethrough size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Heading" icon={<Heading size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <Box w="1px" h="16px" bg="gray.200" mx={2} />
                            <IconButton aria-label="Link" icon={<Link2 size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Code" icon={<Code size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Quote" icon={<Quote size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Bullet List" icon={<List size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Ordered List" icon={<ListOrdered size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                        </HStack>

                        <HStack spacing={2}>
                            <HStack spacing={1} mr={1}>
                                <IconButton aria-label="Text Formatting" icon={<Type size={16} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                                <Text fontSize="10px" fontWeight="800" color="gray.300" mt="1px">Aa^</Text>
                            </HStack>
                            <IconButton aria-label="Attach" icon={<Paperclip size={18} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton aria-label="Emoji" icon={<Smile size={18} />} size="sm" variant="ghost" color="gray.400" _hover={{ color: 'teal.500', bg: 'white' }} />
                            <IconButton
                                aria-label="Send"
                                icon={<Send size={18} />}
                                colorScheme="teal"
                                variant={input.trim() ? "solid" : "ghost"}
                                size="sm"
                                borderRadius="lg"
                                isDisabled={!input.trim()}
                                onClick={handleSend}
                                shadow={input.trim() ? "md" : "none"}
                            />
                        </HStack>
                    </Flex>
                </Box>
            </Box>
        </Flex >
    );
}
