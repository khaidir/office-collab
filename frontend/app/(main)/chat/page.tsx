'use client'

import { Flex, VStack, Text, Box } from '@chakra-ui/react'
import { MessageSquare } from 'lucide-react'

export default function ChatEmptyPage() {
    return (
        <Flex h="full" w="full" align="center" justify="center" bg="gray.50/50">
            <VStack spacing={4}>
                <Box p={6} bg="white" borderRadius="full" shadow="sm">
                    <MessageSquare size={48} color="#CBD5E0" />
                </Box>
                <VStack spacing={1}>
                    <Text fontWeight="800" fontSize="xl" color="gray.700">Select a conversation</Text>
                    <Text color="gray.400" fontSize="sm">Pick a contact or group to start messaging</Text>
                </VStack>
            </VStack>
        </Flex>
    )
}

function ChatPage() {
    const [user, setUser] = useState<User | null>(null)
    const [contacts, setContacts] = useState<ChatItem[]>([])
    const [groups, setGroups] = useState<ChatItem[]>([])
    const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [ws, setWs] = useState<WebSocket | null>(null)
    const [onlineUsers, setOnlineUsers] = useState<Record<string, boolean>>({})
    const toast = useToast()
    const router = useRouter()
    const { isOpen: isGroupOpen, onOpen: onGroupOpen, onClose: onGroupClose } = useDisclosure()
    const { isOpen: isInviteOpen, onOpen: onInviteOpen, onClose: onInviteClose } = useDisclosure()
    const { isOpen: isViewerOpen, onOpen: onViewerOpen, onClose: onViewerClose } = useDisclosure()
    const [viewerImageIndex, setViewerImageIndex] = useState<number>(0)
    const [newGroupName, setNewGroupName] = useState('')
    const [inviteUserID, setInviteUserID] = useState('')
    const inputRef = useRef<HTMLInputElement>(null)
    const [notifications, setNotifications] = useState<any[]>([])
    const { isOpen: isNotifyOpen, onOpen: onNotifyOpen, onClose: onNotifyClose } = useDisclosure()
    const scrollRef = useRef<HTMLDivElement>(null)

    const albumImages = messages.filter(m => m.type === 'file' && /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(m.file_name || ''))

    const [activeMenu, setActiveMenu] = useState('dm')

    const handleCopyText = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({
            title: "Text copied",
            status: "success",
            duration: 2000,
            isClosable: true,
            position: "top"
        });
    };

    const handleFormat = (type: string) => {
        if (!inputRef.current) return;

        const start = inputRef.current.selectionStart || 0;
        const end = inputRef.current.selectionEnd || 0;
        const selectedText = input.substring(start, end);
        let newText = '';
        let cursorOffset = 0;

        switch (type) {
            case 'bold':
                newText = `**${selectedText}**`;
                cursorOffset = 2;
                break;
            case 'italic':
                newText = `*${selectedText}*`;
                cursorOffset = 1;
                break;
            case 'strikethrough':
                newText = `~~${selectedText}~~`;
                cursorOffset = 2;
                break;
            case 'heading':
                newText = `### ${selectedText}`;
                cursorOffset = 4;
                break;
            case 'link':
                newText = `[${selectedText}](url)`;
                cursorOffset = 1; // Put cursor inside [ ]
                break;
            default:
                return;
        }

        const updatedInput = input.substring(0, start) + newText + input.substring(end);
        setInput(updatedInput);

        // Refocus and set selection
        setTimeout(() => {
            if (inputRef.current) {
                inputRef.current.focus();
                const newPos = selectedText ? start + newText.length : start + cursorOffset;
                inputRef.current.setSelectionRange(newPos, newPos);
            }
        }, 0);
    };

    const renderMessageContent = (content: string) => {
        if (!content) return null;

        // Sequence of processing: Mentions -> Bold -> Italic -> Strikethrough
        // This is a simplified version.
        let parts: (string | JSX.Element)[] = [content];

        // Handle Mentions
        parts = parts.flatMap(part => {
            if (typeof part !== 'string') return part;
            return part.split(/(@\S+)/).map((p, i) =>
                p.startsWith('@') ? (
                    <Text as="span" key={`mention-${i}`} color="blue.600" bg="blue.50/50" px={1.5} py={0.5} borderRadius="md" fontWeight="700" cursor="pointer" _hover={{ bg: 'blue.100' }}>
                        {p}
                    </Text>
                ) : p
            );
        });

        // Handle Bold (**text**)
        parts = parts.flatMap(part => {
            if (typeof part !== 'string') return part;
            return part.split(/(\*\*.*?\*\*)/).map((p, i) =>
                p.startsWith('**') && p.endsWith('**') ? (
                    <Text as="span" key={`bold-${i}`} fontWeight="bold" color="gray.900">
                        {p.slice(2, -2)}
                    </Text>
                ) : p
            );
        });

        // Handle Italic (*text*)
        parts = parts.flatMap(part => {
            if (typeof part !== 'string') return part;
            return part.split(/(\*.*?\*)/).map((p, i) =>
                p.startsWith('*') && p.endsWith('*') && !p.startsWith('**') ? (
                    <Text as="i" key={`italic-${i}`} fontStyle="italic">
                        {p.slice(1, -1)}
                    </Text>
                ) : p
            );
        });

        // Handle Strikethrough (~~text~~)
        parts = parts.flatMap(part => {
            if (typeof part !== 'string') return part;
            return part.split(/(~~.*?~~)/).map((p, i) =>
                p.startsWith('~~') && p.endsWith('~~') ? (
                    <Text as="span" key={`strike-${i}`} textDecoration="line-through" color="gray.400">
                        {p.slice(2, -2)}
                    </Text>
                ) : p
            );
        });

        // Handle Links [text](url)
        parts = parts.flatMap(part => {
            if (typeof part !== 'string') return part;
            return part.split(/(\[.*?\]\(.*?\))/).map((p, i) => {
                const match = p.match(/\[(.*?)\]\((.*?)\)/);
                if (match) {
                    return (
                        <Text as="a" key={`link-${i}`} href={match[2]} target="_blank" color="blue.500" textDecoration="underline" _hover={{ color: 'blue.700' }}>
                            {match[1]}
                        </Text>
                    );
                }
                return p;
            });
        });

        // Handle Headings (### text)
        parts = parts.flatMap(part => {
            if (typeof part !== 'string') return part;
            return part.split(/^(### .*$)/m).map((p, i) =>
                p.startsWith('### ') ? (
                    <Text as="span" key={`heading-${i}`} fontSize="xl" fontWeight="800" color="gray.800" display="block" my={2}>
                        {p.slice(4)}
                    </Text>
                ) : p
            );
        });

        return parts;
    };

    const handleReaction = async (messageID: string, emoji: string) => {
        if (!user) return;
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080';
            await axios.post(`${apiBase}/messages/reaction`, {
                message_id: messageID,
                user_id: user.id,
                emoji: emoji
            });
            // Update local state to show reaction immediately
            setMessages(prev => prev.map(m => {
                if (m.id === messageID) {
                    const reactions = m.reactions || [];
                    const emojiIdx = reactions.findIndex((r: any) => r.emoji === emoji);

                    if (emojiIdx > -1) {
                        const userIDs = reactions[emojiIdx].user_ids || [];
                        const userIdx = userIDs.indexOf(user.id);
                        if (userIdx > -1) {
                            userIDs.splice(userIdx, 1);
                        } else {
                            userIDs.push(user.id);
                        }
                        if (userIDs.length === 0) {
                            reactions.splice(emojiIdx, 1);
                        } else {
                            reactions[emojiIdx].user_ids = userIDs;
                        }
                    } else {
                        reactions.push({ emoji, user_ids: [user.id] });
                    }
                    return { ...m, reactions };
                }
                return m;
            }));
        } catch (err) {
            console.error("Failed to add reaction", err);
        }
    };

    const handlePin = async (messageID: string) => {
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080';
            await axios.post(`${apiBase}/messages/pin`, {
                message_id: messageID
            });
            setMessages(prev => prev.map(m =>
                m.id === messageID ? { ...m, is_pinned: !m.is_pinned } : m
            ));
            toast({
                title: "Message pin status updated",
                status: "info",
                duration: 2000
            });
        } catch (err) {
            console.error("Failed to pin message", err);
        }
    };

    const NavItem = ({ icon: Icon, label, isActive, onClick, colorScheme = "teal" }: any) => (
        <Box cursor="pointer" onClick={onClick} position="relative" role="group">
            <VStack spacing={0}>
                <Box
                    p={2.5}
                    borderRadius="xl"
                    bg={isActive ? `${colorScheme}.50` : "transparent"}
                    color={isActive ? `${colorScheme}.500` : "gray.400"}
                    transition="all 0.3s"
                    _groupHover={{ bg: isActive ? `${colorScheme}.100` : "gray.50", color: isActive ? `${colorScheme}.600` : "gray.600" }}
                >
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                </Box>
            </VStack>
            {isActive && (
                <Box
                    position="absolute"
                    left="-14px"
                    top="50%"
                    transform="translateY(-50%)"
                    w="3px"
                    h="20px"
                    bg={`${colorScheme}.500`}
                    borderRadius="0 4px 4px 0"
                />
            )}
        </Box>
    )

    const AccountNavItem = ({ user, isActive, onClick }: any) => (
        <Box cursor="pointer" onClick={onClick} position="relative" role="group">
            <VStack spacing={0}>
                <Box
                    p={1.5}
                    borderRadius="xl"
                    bg={isActive ? `teal.50` : "transparent"}
                    transition="all 0.3s"
                    _groupHover={{ bg: isActive ? `teal.100` : "gray.50" }}
                >
                    <Avatar
                        size="xs"
                        name={user?.username}
                        bg={isActive ? "teal.500" : "gray.400"}
                        color="white"
                        fontWeight="bold"
                    />
                </Box>
            </VStack>
            {isActive && (
                <Box
                    position="absolute"
                    left="-14px"
                    top="50%"
                    transform="translateY(-50%)"
                    w="3px"
                    h="20px"
                    bg={`teal.500`}
                    borderRadius="0 4px 4px 0"
                />
            )}
        </Box>
    )

    const handleLogout = () => {
        localStorage.removeItem('user')
        localStorage.removeItem('selectedChat')
        router.push('/login')
    }

    const openViewer = (imageUrl: string) => {
        const index = albumImages.findIndex(img => img.file_url === imageUrl)
        if (index !== -1) {
            setViewerImageIndex(index)
            onViewerOpen()
        }
    }

    const nextImage = () => setViewerImageIndex((prev) => (prev + 1) % albumImages.length)
    const prevImage = () => setViewerImageIndex((prev) => (prev - 1 + albumImages.length) % albumImages.length)

    const selectedChatRef = useRef<ChatItem | null>(null)

    const fetchData = async (userId: string) => {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
        try {
            // Fetch users
            const usersResp = await axios.get(`${apiBase}/users`);
            if (usersResp.data) {
                setContacts(usersResp.data
                    .filter((u: any) => u.id !== userId)
                    .map((u: any) => ({ ...u, isGroup: false }))
                );
            }

            // Fetch groups
            const groupsResp = await axios.get(`${apiBase}/users/${userId}/groups`);
            if (groupsResp.data) {
                setGroups(groupsResp.data.map((g: any) => ({ ...g, isGroup: true })));
            }
        } catch (err) {
            console.error('Failed to fetch data', err);
            toast({
                title: 'Connection Error',
                description: 'Failed to fetch your contacts and groups',
                status: 'error',
                duration: 3000,
            });
        }
    }

    useEffect(() => {
        const savedChat = localStorage.getItem('selectedChat');
        if (savedChat) {
            const parsedChat = JSON.parse(savedChat);
            setSelectedChat(parsedChat);
            selectedChatRef.current = parsedChat;
        }
    }, []);

    useEffect(() => {
        if (selectedChat) {
            localStorage.setItem('selectedChat', JSON.stringify(selectedChat));
            selectedChatRef.current = selectedChat;
        } else {
            localStorage.removeItem('selectedChat');
            selectedChatRef.current = null;
        }
    }, [selectedChat]);

    useEffect(() => {
        if (user?.id) {
            fetchData(user.id)
        }
    }, [user?.id])

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (!storedUser) {
            router.push('/login')
            return
        }
        const parsedUser: User = JSON.parse(storedUser)
        setUser(parsedUser)

        let isComponentMounted = true;
        let socket: WebSocket | null = null;
        let reconnectTimeout: NodeJS.Timeout;
        let pingInterval: NodeJS.Timeout;

        const connectWS = () => {
            if (!isComponentMounted) return;

            const wsBase = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8080/ws'
            socket = new WebSocket(`${wsBase}?user_id=${parsedUser.id}`)

            socket.onopen = () => {
                console.log('WebSocket connected')
                setWs(socket)

                // Keep-alive heartbeat: send ping every 30 seconds
                pingInterval = setInterval(() => {
                    if (socket?.readyState === WebSocket.OPEN) {
                        socket.send(JSON.stringify({ type: 'ping' }));
                    }
                }, 30000);
            }

            socket.onmessage = (event: MessageEvent) => {
                if (!isComponentMounted) return;

                // Handle potential multiple JSON objects in one frame separated by newlines
                const rawData = event.data.toString();
                const messages = rawData.split('\n').filter((l: string) => l.trim() !== '');

                messages.forEach((rawMsg: string) => {
                    try {
                        const msg: any = JSON.parse(rawMsg)

                        // Handle system notifications (e.g., group invitations)
                        if (msg.type === 'notification') {
                            toast({
                                title: 'New Notification',
                                description: msg.content,
                                status: 'info',
                                duration: 5000,
                                isClosable: true,
                            })
                            setNotifications(prev => [{ ...msg, id: Date.now() }, ...prev])
                            fetchData(parsedUser.id)
                            return
                        }

                        // Handle user status updates
                        if (msg.type === 'user_status') {
                            setOnlineUsers(prev => ({
                                ...prev,
                                [msg.sender_id]: msg.content === 'online'
                            }))
                            return
                        }

                        // Ignore our own messages (echoes from server)
                        if (String(msg.sender_id) === String(parsedUser.id)) return;

                        const currentChat = selectedChatRef.current;

                        const isForCurrentGroup = msg.group_id && currentChat && String(msg.group_id) === String(currentChat.id);
                        const isForCurrentDirect = !msg.group_id && currentChat && (
                            (String(msg.sender_id) === String(currentChat.id) && String(msg.receiver_id) === String(parsedUser.id)) ||
                            (String(msg.sender_id) === String(parsedUser.id) && String(msg.receiver_id) === String(currentChat.id))
                        );

                        if (isForCurrentGroup || isForCurrentDirect) {
                            if (!msg.group_id && String(msg.receiver_id) === String(parsedUser.id) && msg.type === 'text') {
                                try {
                                    msg.content = decryptMessage(msg.content, parsedUser.private_key)
                                } catch (e) {
                                    console.error("Decryption failed", e)
                                }
                            }
                            setMessages((prev: Message[]) => [...prev, msg]);
                        } else {
                            setNotifications(prev => [{ ...msg, id: Date.now(), isUnreadChat: true }, ...prev])
                            toast({
                                title: `New message from ${msg.sender_name || 'Someone'}`,
                                description: msg.group_id ? "New message in group" : "Sent you a message",
                                status: 'success',
                                duration: 3000,
                            })
                        }
                    } catch (e) {
                        console.error("Error parsing message frame", e, rawMsg);
                    }
                });
            }

            socket.onerror = (error) => {
                console.log('WebSocket connection error')
            }

            socket.onclose = (event) => {
                console.log('WebSocket disconnected:', event.reason)
                setWs(null)
                clearInterval(pingInterval);
                // Auto-reconnect after 3 seconds if component still mounted
                if (isComponentMounted) {
                    reconnectTimeout = setTimeout(connectWS, 3000);
                }
            }
        }

        connectWS();

        return () => {
            isComponentMounted = false;
            socket?.close()
            clearTimeout(reconnectTimeout);
            clearInterval(pingInterval);
        }
    }, [router])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    useEffect(() => {
        if (!selectedChat || !user) return;

        const fetchHistory = async () => {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080';
            try {
                const resp = await axios.get(`${apiBase}/messages/history`, {
                    params: {
                        user_id: user.id,
                        target_id: selectedChat.id,
                        is_group: selectedChat.isGroup
                    }
                });

                const history = resp.data.map((msg: Message) => {
                    // Decrypt if it's a direct message (text) where I am the receiver
                    if (!msg.group_id && String(msg.receiver_id) === String(user.id) && msg.type === 'text') {
                        try {
                            return { ...msg, content: decryptMessage(msg.content, user.private_key) };
                        } catch (e) {
                            console.error("Decryption failed for history message", e);
                        }
                    }
                    return msg;
                });
                setMessages(history);
            } catch (err) {
                console.error('Failed to fetch history', err);
            }
        };

        fetchHistory();
    }, [selectedChat?.id, user?.id]);

    const sendMessage = () => {
        if (!input || !selectedChat || !ws || !user) return

        if (ws.readyState !== WebSocket.OPEN) {
            toast({ title: 'Connecting...', status: 'warning', duration: 2000 })
            return
        }

        let content = input
        let receiverID = selectedChat.isGroup ? "" : selectedChat.id
        let groupID = selectedChat.isGroup ? selectedChat.id : ""

        if (!selectedChat.isGroup && selectedChat.public_key) {
            content = encryptMessage(input, selectedChat.public_key)
        }

        const msg: Message = {
            type: 'text',
            content: content,
            receiver_id: receiverID,
            group_id: groupID,
            sender_id: user.id,
            sender_name: user.username,
        }

        ws.send(JSON.stringify(msg))

        // Append locally with plain text so sender sees it immediately
        setMessages((prev: Message[]) => [...prev, {
            ...msg,
            content: input,
            created_at: new Date().toISOString()
        }])

        setInput('')
    }

    const handleCreateGroup = async () => {
        if (!user) return
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            const resp = await axios.post(`${apiBase}/groups`, {
                name: newGroupName,
                creator_id: user.id,
            })
            setGroups((prev: ChatItem[]) => [...prev, { ...resp.data, isGroup: true }])
            onGroupClose()
        } catch (err) {
            toast({ title: 'Error creating group', status: 'error' })
        }
    }

    const handleInvite = async () => {
        if (!selectedChat) return
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            await axios.post(`${apiBase}/groups/${selectedChat.id}/invite`, {
                user_id: inviteUserID,
            })
            toast({ title: 'User invited', status: 'success' })
            onInviteClose()
        } catch (err) {
            toast({ title: 'Failed to invite user', status: 'error' })
        }
    }

    const handleNotificationClick = (n: any) => {
        if (n.group_id) {
            // It's a group notification or message
            const group = groups.find(g => String(g.id) === String(n.group_id));
            setSelectedChat({
                id: n.group_id,
                name: group?.name || 'Group Chat',
                isGroup: true
            });
        } else if (n.sender_id) {
            // It's a private message
            const contact = contacts.find(c => String(c.id) === String(n.sender_id));
            setSelectedChat({
                id: n.sender_id,
                username: contact?.username || n.sender_name || 'User',
                public_key: contact?.public_key || '',
                isGroup: false
            });
        }

        // Remove this notification from list
        setNotifications(prev => prev.filter(item => item.id !== n.id));
        onNotifyClose();
    }

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !selectedChat || !user) return

        const formData = new FormData()
        formData.append('file', file)

        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            const resp = await axios.post(`${apiBase}/upload`, formData)
            const { url, file_name } = resp.data

            const msg: Message = {
                type: 'file',
                content: `Sent a file: ${file_name}`,
                file_url: url,
                file_name: file_name,
                receiver_id: selectedChat.isGroup ? "" : selectedChat.id,
                group_id: selectedChat.isGroup ? selectedChat.id : "",
                sender_id: user.id,
                sender_name: user.username,
            }
            ws?.send(JSON.stringify(msg))
            setMessages((prev: Message[]) => [...prev, { ...msg, created_at: new Date().toISOString() }])
        } catch (err) {
            toast({ title: 'Upload failed', status: 'error' })
        }
    }

    return (
        <Flex h="100vh" bg="gray.50" p={{ base: 0, md: 4 }} overflow="hidden" gap={4}>
            {/* Navigation Rail */}
            <VStack
                w="70px"
                bg="white"
                borderRadius="3xl"
                py={6}
                spacing={0}
                shadow="xl"
                display={{ base: "none", md: "flex" }}
                justify="space-between"
                align="center"
            >
                <VStack spacing={4} align="center" w="full">
                    <Box mb={4}>
                        <Box
                            boxSize="40px"
                            bgGradient="linear(to-br, teal.400, blue.500)"
                            borderRadius="xl"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            shadow="lg"
                            _hover={{ transform: 'rotate(5deg) scale(1.05)' }}
                            transition="all 0.2s"
                            cursor="pointer"
                        >
                            <Text color="white" fontWeight="900" fontSize="xl">C</Text>
                        </Box>
                    </Box>

                    <NavItem icon={LayoutDashboard} label="Dashboard" isActive={activeMenu === 'dashboard'} onClick={() => setActiveMenu('dashboard')} />
                    <NavItem icon={Users} label="Groups" isActive={activeMenu === 'groups'} onClick={() => setActiveMenu('groups')} />
                    <NavItem icon={MessageSquare} label="Messages" isActive={activeMenu === 'dm'} onClick={() => setActiveMenu('dm')} />
                    <NavItem icon={Contact} label="Contacts" isActive={activeMenu === 'contacts'} onClick={() => setActiveMenu('contacts')} />
                    <NavItem icon={Briefcase} label="Projects" isActive={activeMenu === 'projects'} onClick={() => setActiveMenu('projects')} />
                    <NavItem icon={Columns} label="Issues" isActive={activeMenu === 'issues'} onClick={() => setActiveMenu('issues')} />
                    <NavItem icon={Settings} label="Settings" isActive={activeMenu === 'settings'} onClick={() => setActiveMenu('settings')} />
                    <NavItem icon={ShieldCheck} label="Admin" isActive={activeMenu === 'admin'} onClick={() => setActiveMenu('admin')} />
                </VStack>

                <VStack spacing={4} align="center" w="full">
                    <NavItem icon={User} label="Profile" isActive={activeMenu === 'profile'} onClick={() => setActiveMenu('profile')} />
                    <AccountNavItem user={user} isActive={activeMenu === 'account'} onClick={() => setActiveMenu('account')} />
                    <NavItem icon={LogOut} label="Logout" colorScheme="red" onClick={handleLogout} />
                </VStack>
            </VStack>

            {/* Main Content Sections */}
            {['dm', 'groups', 'contacts'].includes(activeMenu) ? (
                <>
                    {/* Sidebar */}
                    <Box
                        w={{ base: "full", md: "320px" }}
                        h="full"
                        bg="white"
                        borderRadius={{ base: "none", md: "2xl" }}
                        boxShadow="xl"
                        p={0}
                        display={{ base: selectedChat ? "none" : "block", md: "block" }}
                        overflow="hidden"
                    >
                        <VStack align="stretch" spacing={0} h="full">
                            <Box p={3}>
                                <HStack justify="space-between" mb={3}>
                                    <VStack align="start" spacing={0}>
                                        <Text fontWeight="800" fontSize="lg" bgGradient="linear(to-r, teal.400, blue.500)" bgClip="text">
                                            Chatly
                                        </Text>
                                        <Text fontSize="9px" color="gray.500" fontWeight="medium">Secure Messaging</Text>
                                    </VStack>
                                    <HStack spacing={1}>
                                        <Popover isOpen={isNotifyOpen} onOpen={onNotifyOpen} onClose={onNotifyClose}>
                                            <PopoverTrigger>
                                                <Box position="relative">
                                                    <IconButton
                                                        aria-label="Notifications"
                                                        icon={<Bell size={16} />}
                                                        variant="ghost"
                                                        color="gray.600"
                                                        _hover={{ bg: "gray.100" }}
                                                        borderRadius="lg"
                                                        size="sm"
                                                    />
                                                    {notifications.length > 0 && (
                                                        <Badge
                                                            position="absolute"
                                                            top="2px"
                                                            right="2px"
                                                            colorScheme="red"
                                                            borderRadius="full"
                                                            variant="solid"
                                                            fontSize="2xs"
                                                            px={1}
                                                        >
                                                            {notifications.length}
                                                        </Badge>
                                                    )}
                                                </Box>
                                            </PopoverTrigger>
                                            <PopoverContent borderRadius="xl" shadow="2xl" border="none" _focus={{ outline: 'none' }}>
                                                <PopoverArrow />
                                                <PopoverCloseButton />
                                                <PopoverHeader fontWeight="800" border="none" pt={4} color="gray.700">
                                                    Notifications
                                                </PopoverHeader>
                                                <PopoverBody pb={4}>
                                                    {notifications.length === 0 ? (
                                                        <VStack py={4}>
                                                            <Text fontSize="sm" color="gray.400">All caught up!</Text>
                                                        </VStack>
                                                    ) : (
                                                        <VStack align="stretch" spacing={3} maxH="300px" overflowY="auto">
                                                            {notifications.map((n) => (
                                                                <Box
                                                                    key={n.id}
                                                                    p={3}
                                                                    bg="teal.50"
                                                                    borderRadius="xl"
                                                                    borderLeft="4px solid"
                                                                    borderColor="teal.400"
                                                                    cursor="pointer"
                                                                    _hover={{ bg: "teal.100", transform: "translateX(2px)" }}
                                                                    transition="all 0.2s"
                                                                    onClick={() => handleNotificationClick(n)}
                                                                >
                                                                    <HStack justify="space-between" mb={1}>
                                                                        <Text fontSize="xs" fontWeight="800" color="teal.700">
                                                                            {n.sender_name || 'System Update'}
                                                                        </Text>
                                                                        <Text fontSize="10px" color="gray.400">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                                                                    </HStack>
                                                                    <Text fontSize="xs" color="gray.700" isTruncated>{n.content || (n.type === 'file' ? 'Sent a file' : 'New message')}</Text>
                                                                </Box>
                                                            ))}
                                                            <Button size="sm" variant="ghost" colorScheme="teal" onClick={() => setNotifications([])} borderRadius="lg">
                                                                Clear all
                                                            </Button>
                                                        </VStack>
                                                    )}
                                                </PopoverBody>
                                            </PopoverContent>
                                        </Popover>
                                        <IconButton
                                            aria-label="Add Group"
                                            icon={<Plus size={16} />}
                                            variant="ghost"
                                            bg="teal.50"
                                            color="teal.600"
                                            _hover={{ bg: "teal.100" }}
                                            borderRadius="lg"
                                            onClick={onGroupOpen}
                                            size="sm"
                                        />
                                    </HStack>
                                </HStack>

                                <Box bg="gray.50" borderRadius="md" px={2} py={1} border="1px solid" borderColor="gray.100" transition="all 0.2s" _focusWithin={{ borderColor: "teal.300", bg: "white", boxShadow: "sm" }}>
                                    <HStack>
                                        <Search size={14} color="#A0AEC0" />
                                        <Input placeholder="Search messages..." variant="unstyled" fontSize="11px" py={0.5} />
                                    </HStack>
                                </Box>
                            </Box>

                            <VStack align="stretch" spacing={1} overflowY="auto" flex={1} px={3} pb={4} sx={{
                                '&::-webkit-scrollbar': { width: '4px' },
                                '&::-webkit-scrollbar-track': { background: 'transparent' },
                                '&::-webkit-scrollbar-thumb': { background: 'gray.200', borderRadius: 'full' },
                            }}>
                                {activeMenu === 'groups' && (
                                    <>
                                        <Box px={3} py={2}>
                                            <Text fontSize="xs" fontWeight="800" color="gray.400" textTransform="uppercase" letterSpacing="wider">Your Groups</Text>
                                        </Box>
                                        {groups.length === 0 && <Text px={3} fontSize="xs" color="gray.400">No groups yet</Text>}
                                        {groups.map((g: ChatItem) => (
                                            <HStack
                                                key={g.id}
                                                px={4}
                                                py={3}
                                                _hover={{ bg: 'gray.50' }}
                                                transition="all 0.2s"
                                                cursor="pointer"
                                                borderRadius="xl"
                                                bg={selectedChat?.id === g.id ? 'blue.50/50' : 'transparent'}
                                                border="1px solid"
                                                borderColor={selectedChat?.id === g.id ? 'blue.100' : 'transparent'}
                                                onClick={() => {
                                                    if (selectedChat?.id !== g.id) {
                                                        setSelectedChat({ ...g, isGroup: true });
                                                        setMessages([]);
                                                    }
                                                }}
                                            >
                                                <Avatar size="xs" name={g.name} borderRadius="md" bg="blue.500" />
                                                <VStack align="start" spacing={0} flex={1} overflow="hidden">
                                                    <Text fontSize="13px" fontWeight="700" color={selectedChat?.id === g.id ? 'blue.700' : 'gray.700'} isTruncated w="full">{g.name}</Text>
                                                    <Text fontSize="11px" color="gray.400" isTruncated w="full">Active workspace</Text>
                                                </VStack>
                                            </HStack>
                                        ))}
                                    </>
                                )}

                                {activeMenu === 'dm' && (
                                    <>
                                        <Box px={3} py={2}>
                                            <Text fontSize="10px" fontWeight="800" color="gray.400" textTransform="uppercase" letterSpacing="wider">Direct Messages</Text>
                                        </Box>
                                        {contacts.length === 0 && <Text px={3} fontSize="xs" color="gray.400">No contacts yet</Text>}
                                        {contacts.map((c: ChatItem) => (
                                            <HStack
                                                key={c.id}
                                                px={4}
                                                py={3}
                                                _hover={{ bg: 'gray.50' }}
                                                transition="all 0.2s"
                                                cursor="pointer"
                                                borderRadius="xl"
                                                bg={selectedChat?.id === c.id ? 'blue.50/50' : 'transparent'}
                                                border="1px solid"
                                                borderColor={selectedChat?.id === c.id ? 'blue.100' : 'transparent'}
                                                onClick={() => {
                                                    if (selectedChat?.id !== c.id) {
                                                        setSelectedChat({ ...c, isGroup: false });
                                                        setMessages([]);
                                                    }
                                                }}
                                            >
                                                <Avatar size="xs" name={c.username} borderRadius="md" />
                                                <VStack align="start" spacing={0} flex={1} overflow="hidden">
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="13px" fontWeight="700" color={selectedChat?.id === c.id ? 'blue.700' : 'gray.700'} isTruncated>{c.username}</Text>
                                                        <Box w={2} h={2} borderRadius="full" bg={onlineUsers[c.id] ? "green.400" : "gray.300"} />
                                                    </HStack>
                                                    <Text fontSize="11px" color="gray.400" isTruncated w="full">Private chat</Text>
                                                </VStack>
                                            </HStack>
                                        ))}
                                    </>
                                )}

                                {activeMenu === 'contacts' && (
                                    <>
                                        <Box px={3} py={2}>
                                            <Text fontSize="10px" fontWeight="800" color="gray.400" textTransform="uppercase" letterSpacing="wider">All Contacts</Text>
                                        </Box>
                                        {contacts.map((c: ChatItem) => (
                                            <HStack
                                                key={c.id}
                                                px={3}
                                                py={1.5}
                                                _hover={{ bg: 'blue.50' }}
                                                transition="all 0.2s"
                                                cursor="pointer"
                                                borderRadius="xl"
                                                onClick={() => { setSelectedChat({ ...c, isGroup: false }); setMessages([]); setActiveMenu('dm'); }}
                                            >
                                                <Avatar size="sm" name={c.username} borderRadius="lg" />
                                                <VStack align="start" spacing={0} flex={1}>
                                                    <Text fontSize="13px" fontWeight="600" color="gray.700">{c.username}</Text>
                                                    <Text fontSize="11px" color="gray.400">View details</Text>
                                                </VStack>
                                            </HStack>
                                        ))}
                                    </>
                                )}
                            </VStack>

                            {user && (
                                <Box p={4} borderTop="1px solid" borderColor="gray.50" bg="white">
                                    <HStack
                                        spacing={3}
                                        p={3}
                                        borderRadius="xl"
                                        cursor="pointer"
                                        transition="all 0.2s"
                                        _hover={{ bg: 'teal.50', color: 'teal.600' }}
                                        onClick={() => {/* To be implemented */ }}
                                    >
                                        <Settings size={20} />
                                        <Text fontSize="sm" fontWeight="600">
                                            {activeMenu === 'groups' ? 'Group Settings' : activeMenu === 'contacts' ? 'Contact Settings' : 'Chat Settings'}
                                        </Text>
                                    </HStack>
                                </Box>
                            )}
                        </VStack>
                    </Box>

                    {/* Chat Area */}
                    <Flex
                        flex={1}
                        direction="column"
                        bg="white"
                        borderRadius={{ base: "none", md: "2xl" }}
                        boxShadow="xl"
                        position="relative"
                        overflow="hidden"
                    >
                        {selectedChat ? (
                            <>
                                <Box
                                    px={6}
                                    py={3}
                                    borderBottom="1px solid"
                                    borderColor="gray.100"
                                    bg="white"
                                    position="sticky"
                                    top={0}
                                    zIndex={10}
                                >
                                    <HStack spacing={4}>
                                        <IconButton
                                            display={{ base: "flex", md: "none" }}
                                            aria-label="Back"
                                            icon={<ChevronLeft size={20} />}
                                            variant="ghost"
                                            onClick={() => setSelectedChat(null)}
                                            size="sm"
                                        />
                                        <Avatar size="md" name={selectedChat.name || selectedChat.username} borderRadius="xl" boxShadow="md" />
                                        <VStack align="start" spacing={0} flex={1}>
                                            <Text fontWeight="1000" fontSize="lg" color="gray.800">{selectedChat.name || selectedChat.username}</Text>
                                            <HStack spacing={2}>
                                                <Box w={2.5} h={2.5} borderRadius="full" bg={selectedChat.isGroup ? "green.400" : (onlineUsers[selectedChat.id] ? "green.400" : "gray.300")} />
                                                <Text fontSize="13px" color="gray.500" fontWeight="700">
                                                    {selectedChat.isGroup ? "Active workspace" : (onlineUsers[selectedChat.id] ? "Active Now" : "Last seen recently")}
                                                </Text>
                                            </HStack>
                                        </VStack>
                                        <HStack spacing={2}>
                                            <IconButton aria-label="Search" icon={<Search size={22} />} variant="ghost" size="md" color="gray.400" borderRadius="xl" />
                                            {selectedChat.isGroup && (
                                                <IconButton
                                                    aria-label="Invite" icon={<Users size={22} />}
                                                    variant="ghost" color="gray.400"
                                                    _hover={{ bg: "gray.100" }}
                                                    borderRadius="xl"
                                                    ml="auto" onClick={onInviteOpen}
                                                    size="md"
                                                />
                                            )}
                                            <IconButton aria-label="Settings" icon={<Settings size={22} />} variant="ghost" size="md" color="gray.400" borderRadius="xl" />
                                        </HStack>
                                    </HStack>
                                </Box>

                                <Box
                                    flex={1} p={0} overflowY="auto" ref={scrollRef}
                                    bg="white"
                                    sx={{
                                        '&::-webkit-scrollbar': { display: 'none' },
                                        msOverflowStyle: 'none',
                                        scrollbarWidth: 'none'
                                    }}
                                >
                                    <VStack align="stretch" spacing={0}>
                                        <AnimatePresence initial={false}>
                                            {messages.map((m: any, idx: number) => {
                                                const isMe = !!user && m.sender_id === user.id;
                                                const prevMsg = idx > 0 ? messages[idx - 1] : null;
                                                const nextMsg = idx < messages.length - 1 ? messages[idx + 1] : null;

                                                const isFirstInGroup = !prevMsg || prevMsg.sender_id !== m.sender_id;

                                                // Date Separator Logic
                                                const currentDate = m.created_at ? new Date(m.created_at).toDateString() : null;
                                                const prevDate = prevMsg?.created_at ? new Date(prevMsg.created_at).toDateString() : null;
                                                const showDateSeparator = currentDate !== prevDate;

                                                return (
                                                    <Box key={m.id || idx} w="full">
                                                        {showDateSeparator && currentDate && (
                                                            <Flex align="center" mt={3} mb={3} px={8}>
                                                                <Box flex={1} h="1px" bg="gray.100" />
                                                                <Text mx={4} fontSize="11px" fontWeight="700" color="gray.400" textTransform="uppercase" letterSpacing="0.05em">
                                                                    {new Date(m.created_at).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                                                                </Text>
                                                                <Box flex={1} h="1px" bg="gray.100" />
                                                            </Flex>
                                                        )}
                                                        <MotionFlex
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            exit={{ opacity: 0 }}
                                                            transition={{ duration: 0.15 }}
                                                            w="full"
                                                            role="group"
                                                            position="relative"
                                                            px={8}
                                                            pt={isFirstInGroup ? 4 : 0.25}
                                                            pb={0.25}
                                                            _hover={{ bg: "gray.50" }}
                                                        >
                                                            {/* Floating Action Menu */}
                                                            <Box
                                                                position="absolute"
                                                                top="-16px"
                                                                right={8}
                                                                opacity={0}
                                                                _groupHover={{ opacity: 1 }}
                                                                transition="all 0.1s"
                                                                zIndex={20}
                                                                bg="white"
                                                                borderRadius="lg"
                                                                boxShadow="sm"
                                                                border="1px solid"
                                                                borderColor="gray.100"
                                                                p={1}
                                                            >
                                                                <MessageActions
                                                                    message={m}
                                                                    onDelete={() => { }}
                                                                    onCopy={handleCopyText}
                                                                    onPin={() => handlePin(m.id)}
                                                                />
                                                            </Box>

                                                            <HStack align="flex-start" spacing={4} w="full">
                                                                <Box w="32px" flexShrink={0}>
                                                                    {isFirstInGroup ? (
                                                                        <Avatar
                                                                            size="sm"
                                                                            name={m.sender_name}
                                                                            borderRadius="md"
                                                                            boxShadow="sm"
                                                                            mt="2px"
                                                                        />
                                                                    ) : (
                                                                        <Box boxSize="full" display="flex" justifyContent="center">
                                                                            <Text fontSize="10px" color="gray.400" opacity={0} _groupHover={{ opacity: 1 }} transition="all 0.1s" mt={1}>
                                                                                {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}
                                                                            </Text>
                                                                        </Box>
                                                                    )}
                                                                </Box>

                                                                <VStack align="stretch" spacing={0} flex={1}>
                                                                    {isFirstInGroup && (
                                                                        <HStack spacing={3} mb={0.5} align="center" h="32px">
                                                                            <Text fontSize="16px" fontWeight="800" color="gray.900" cursor="pointer" _hover={{ textDecoration: 'underline' }}>
                                                                                {m.sender_name || 'Anonymous'}
                                                                            </Text>
                                                                            <Text fontSize="12px" color="gray.400" fontWeight="500">
                                                                                {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : ''}
                                                                            </Text>
                                                                        </HStack>
                                                                    )}

                                                                    <Box position="relative" w="full">
                                                                        <Text
                                                                            fontSize="14px"
                                                                            lineHeight="1.6"
                                                                            color="gray.600"
                                                                            whiteSpace="pre-wrap"
                                                                            wordBreak="break-word"
                                                                        >
                                                                            {renderMessageContent(m.content)}
                                                                        </Text>

                                                                        {m.type === 'file' && (
                                                                            <Box mt={2} mb={1}>
                                                                                {/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(m.file_name || '') ? (
                                                                                    <Box borderRadius="lg" border="1px solid" borderColor="gray.100" overflow="hidden" cursor="pointer" onClick={() => m.file_url && openViewer(m.file_url)} maxW="400px" transition="all 0.2s" _hover={{ shadow: 'md' }}>
                                                                                        <Image src={m.file_url} alt={m.file_name} maxH="300px" w="full" objectFit="cover" />
                                                                                    </Box>
                                                                                ) : (
                                                                                    <Flex
                                                                                        as="a" href={m.file_url} target="_blank" align="center" p={2} bg="gray.50" borderRadius="xl" border="1px solid" borderColor="gray.200" maxW="300px" transition="all 0.2s" _hover={{ bg: 'gray.100' }}
                                                                                    >
                                                                                        <Box p={2} bg="white" borderRadius="lg" shadow="sm" mr={3}>
                                                                                            <Paperclip size={16} color="#4A5568" />
                                                                                        </Box>
                                                                                        <VStack align="start" spacing={0} overflow="hidden">
                                                                                            <Text fontSize="12px" fontWeight="700" isTruncated w="full">{m.file_name}</Text>
                                                                                            <Text fontSize="10px" color="gray.400">Archive File</Text>
                                                                                        </VStack>
                                                                                    </Flex>
                                                                                )}
                                                                            </Box>
                                                                        )}
                                                                    </Box>

                                                                    {m.reactions && m.reactions.length > 0 && (
                                                                        <HStack spacing={2} mt={3}>
                                                                            {m.reactions.map((r: any, rIdx: number) => (
                                                                                <Flex
                                                                                    key={rIdx} align="center" bg="white" border="1px solid" borderColor="gray.200"
                                                                                    borderRadius="full" px={3} py={1} cursor="pointer"
                                                                                    shadow="xs"
                                                                                    onClick={() => handleReaction(m.id || idx, r.emoji)}
                                                                                    transition="all 0.1s"
                                                                                    _hover={{ bg: 'blue.50', borderColor: 'blue.400', shadow: 'sm' }}
                                                                                >
                                                                                    <Text fontSize="14px" mr={2}>{r.emoji}</Text>
                                                                                    <Text fontSize="12px" fontWeight="800" color="blue.700">{r.user_ids?.length}</Text>
                                                                                </Flex>
                                                                            ))}
                                                                        </HStack>
                                                                    )}
                                                                </VStack>
                                                            </HStack>
                                                        </MotionFlex>
                                                    </Box>
                                                );
                                            })}
                                        </AnimatePresence>
                                        {messages.length === 0 && (
                                            <Flex direction="column" align="center" justify="center" h="40vh" opacity={0.5}>
                                                <Text color="gray.400" fontSize="sm">No messages yet. Say hi! 👋</Text>
                                            </Flex>
                                        )}
                                    </VStack>
                                </Box>

                                <Box p={4} pb={6} bg="white">
                                    <Box
                                        borderRadius="xl"
                                        border="1px solid"
                                        borderColor="gray.200"
                                        bg="white"
                                        boxShadow="sm"
                                        transition="all 0.2s"
                                        _focusWithin={{ borderColor: "blue.400", boxShadow: "md" }}
                                        overflow="hidden"
                                    >
                                        <Box px={4} pt={4}>
                                            <Input
                                                ref={inputRef}
                                                placeholder={`Reply to ${selectedChat?.name || selectedChat?.username}...`}
                                                variant="unstyled"
                                                fontSize="15px"
                                                value={input}
                                                onChange={(e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
                                                onKeyPress={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && sendMessage()}
                                                _placeholder={{ color: "gray.300" }}
                                            />
                                        </Box>

                                        <Flex px={2} py={2} justify="space-between" align="center" bg="white">
                                            <HStack spacing={1}>
                                                <IconButton
                                                    aria-label="Bold" icon={<Bold size={16} />} variant="ghost" size="sm" color="gray.500" borderRadius="md"
                                                    onClick={() => handleFormat('bold')}
                                                />
                                                <IconButton
                                                    aria-label="Italic" icon={<Italic size={16} />} variant="ghost" size="sm" color="gray.500" borderRadius="md"
                                                    onClick={() => handleFormat('italic')}
                                                />
                                                <IconButton
                                                    aria-label="Strikethrough" icon={<Strikethrough size={16} />} variant="ghost" size="sm" color="gray.500" borderRadius="md"
                                                    onClick={() => handleFormat('strikethrough')}
                                                />
                                                <IconButton
                                                    aria-label="Heading" icon={<Heading size={16} />} variant="ghost" size="sm" color="gray.500" borderRadius="md"
                                                    onClick={() => handleFormat('heading')}
                                                />
                                                <IconButton
                                                    aria-label="Link" icon={<Link size={16} />} variant="ghost" size="sm" color="gray.500" borderRadius="md"
                                                    onClick={() => handleFormat('link')}
                                                />
                                                <Box w="1px" h="16px" bg="gray.100" mx={1} />
                                                <IconButton aria-label="Text Style" icon={<Type size={16} />} variant="ghost" size="sm" color="gray.500" borderRadius="md" />
                                            </HStack>

                                            <HStack spacing={2}>
                                                <Box w="1px" h="20px" bg="gray.200" mx={1} />
                                                <input type="file" id="fileInput" style={{ display: 'none' }} onChange={handleFileUpload} />
                                                <IconButton
                                                    aria-label="Attach file" icon={<Paperclip size={18} />} variant="ghost" color="gray.500"
                                                    onClick={() => (document.getElementById('fileInput') as HTMLInputElement)?.click()}
                                                    size="sm" borderRadius="md"
                                                />
                                                <IconButton aria-label="Emoji" icon={<Smile size={18} />} variant="ghost" color="gray.500" size="sm" borderRadius="md" />
                                                <IconButton
                                                    colorScheme="blue"
                                                    aria-label="Send message"
                                                    icon={<Send size={18} />}
                                                    onClick={sendMessage}
                                                    borderRadius="lg"
                                                    size="md"
                                                    isDisabled={!input.trim()}
                                                    boxShadow="sm"
                                                />
                                            </HStack>
                                        </Flex>
                                    </Box>
                                </Box>
                            </>
                        ) : (
                            <Flex flex={1} align="center" justify="center" direction="column" bg="gray.50/30">
                                <MotionBox
                                    p={10} borderRadius="3xl" bg="white" boxShadow="2xl" textAlign="center" maxW="400px"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                >
                                    <Box bg="teal.50" w={20} h={20} borderRadius="2xl" display="flex" alignItems="center" justifyContent="center" mx="auto" mb={6}>
                                        <Users size={40} color="#319795" />
                                    </Box>
                                    <Text fontWeight="800" fontSize="2xl" mb={3} color="gray.800">Welcome to Chatly</Text>
                                    <Text color="gray.500" mb={8} fontSize="sm">Select a conversation from the sidebar to start messaging securely.</Text>
                                    <Button
                                        colorScheme="teal" variant="outline" borderRadius="xl"
                                        onClick={onGroupOpen} leftIcon={<Plus size={18} />}
                                    >
                                        Create a New Group
                                    </Button>
                                </MotionBox>
                            </Flex>
                        )}
                    </Flex>
                </>
            ) : (
                <Flex
                    flex={1}
                    w="full"
                    bg="white"
                    borderRadius={{ base: "none", md: "2xl" }}
                    boxShadow="xl"
                    overflow="hidden"
                    direction="column"
                >
                    {activeMenu === 'dashboard' && <DashboardView />}
                    {activeMenu === 'projects' && <ProjectPage />}
                    {activeMenu === 'issues' && <KanbanPage />}
                    {activeMenu === 'account' && <AccountSettings />}
                    {['profile', 'settings', 'admin'].includes(activeMenu) && (
                        <VStack py={20} px={6} spacing={4} textAlign="center" w="full">
                            <Box bg="gray.50" p={4} borderRadius="2xl">
                                <Plus size={32} color="#A0AEC0" />
                            </Box>
                            <Text fontWeight="800" fontSize="lg">{activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)} Module</Text>
                            <Text fontSize="sm" color="gray.500">This feature is currently being integrated into your workspace.</Text>
                        </VStack>
                    )}
                </Flex>
            )}

            {/* Modals */}
            <Modal isOpen={isGroupOpen} onClose={onGroupClose} isCentered>
                <ModalOverlay backdropFilter="blur(10px)" bg="blackAlpha.300" />
                <ModalContent borderRadius="3xl" p={2}>
                    <ModalHeader fontWeight="800">Create New Group</ModalHeader>
                    <ModalBody>
                        <FormControl>
                            <FormLabel fontSize="sm" fontWeight="bold">Group Name</FormLabel>
                            <Input
                                placeholder="e.g. Project Alpha" borderRadius="xl"
                                value={newGroupName} onChange={(e: ChangeEvent<HTMLInputElement>) => setNewGroupName(e.target.value)}
                            />
                        </FormControl>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="ghost" mr={3} onClick={onGroupClose}>Cancel</Button>
                        <Button colorScheme="teal" onClick={handleCreateGroup}>Create Group</Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={isInviteOpen} onClose={onInviteClose} isCentered>
                <ModalOverlay backdropFilter="blur(10px)" bg="blackAlpha.300" />
                <ModalContent borderRadius="3xl" p={2}>
                    <ModalHeader fontWeight="800">Invite to Group</ModalHeader>
                    <ModalBody>
                        <FormControl>
                            <FormLabel fontSize="sm" fontWeight="bold">User ID</FormLabel>
                            <Input
                                borderRadius="xl" value={inviteUserID}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setInviteUserID(e.target.value)}
                                placeholder="Paste user ID here..."
                            />
                        </FormControl>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="ghost" mr={3} onClick={onInviteClose}>Cancel</Button>
                        <Button colorScheme="teal" onClick={handleInvite}>Send Invite</Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Modal isOpen={isViewerOpen} onClose={onViewerClose} size="full" variant="unstyled">
                <ModalOverlay bg="blackAlpha.900" backdropFilter="blur(10px)" />
                <ModalContent bg="transparent" h="full" m={0}>
                    <ModalBody p={0} position="relative" display="flex" alignItems="center" justifyContent="center">
                        <IconButton
                            aria-label="Close" icon={<X size={24} />} position="absolute" top={6} right={6}
                            onClick={onViewerClose} variant="ghost" color="white"
                        />
                        {albumImages.length > 1 && (
                            <>
                                <IconButton
                                    aria-label="Previous" icon={<ChevronLeft size={30} />} position="absolute" left={6}
                                    onClick={(e) => { e.stopPropagation(); prevImage(); }} variant="ghost" color="white"
                                />
                                <IconButton
                                    aria-label="Next" icon={<ChevronRight size={30} />} position="absolute" right={6}
                                    onClick={(e) => { e.stopPropagation(); nextImage(); }} variant="ghost" color="white"
                                />
                            </>
                        )}
                        <VStack spacing={4}>
                            <Box borderRadius="2xl" overflow="hidden" bg="whiteAlpha.100">
                                <Image src={albumImages[viewerImageIndex]?.file_url} alt="View" maxH="80vh" objectFit="contain" />
                            </Box>
                            <HStack bg="blackAlpha.600" p={2} px={4} borderRadius="full">
                                <Text color="white" fontSize="sm">{albumImages[viewerImageIndex]?.file_name}</Text>
                                <IconButton
                                    as="a" href={albumImages[viewerImageIndex]?.file_url} download
                                    aria-label="Download" icon={<Download size={18} />} size="sm" variant="ghost" color="white"
                                />
                            </HStack>
                        </VStack>
                    </ModalBody>
                </ModalContent>
            </Modal>
        </Flex>
    );
}
