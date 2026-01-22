'use client'

import React, { createContext, useContext, useState, useEffect, useRef } from 'react'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useToast } from '@chakra-ui/react'
import { useRouter, usePathname } from 'next/navigation'
import { encryptMessage, decryptMessage } from '@/lib/encryption'

interface User {
    id: string;
    username: string;
    email: string;
    public_key: string;
    private_key: string;
}

interface Message {
    id?: string;
    type: 'text' | 'file' | 'notification' | 'user_status' | 'ping' | 'typing';
    content: string;
    receiver_id: string;
    group_id: string;
    sender_id: string;
    sender_name?: string;
    file_url?: string;
    file_name?: string;
    created_at?: string;
    is_pinned?: boolean;
    reactions?: { emoji: string; user_ids: string[] }[];
    reply_to_id?: string;
    reply_to?: Message;
    is_forwarded?: boolean;
    forwarded_from?: string;
}

interface ChatItem {
    id: string;
    name?: string;
    username?: string;
    public_key?: string;
    isGroup: boolean;
}

interface ChatContextType {
    user: User | null;
    contacts: ChatItem[];
    setContacts: React.Dispatch<React.SetStateAction<ChatItem[]>>;
    groups: ChatItem[];
    setGroups: React.Dispatch<React.SetStateAction<ChatItem[]>>;
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    onlineUsers: Record<string, boolean>;
    ws: WebSocket | null;
    selectedChat: ChatItem | null;
    setSelectedChat: (chat: ChatItem | null) => void;
    notifications: any[];
    setNotifications: React.Dispatch<React.SetStateAction<any[]>>;
    typingUsers: Record<string, string>; // key: group_id or sender_id, value: sender_name
    lastMessages: Record<string, Message>; // key: group_id or other user id
    unreadCounts: Record<string, number>;
    sendTyping: (isGroup: boolean, targetId: string) => void;
    markAsRead: (chatId: string) => void;
    handleLogout: () => void;
    refreshData: () => Promise<void>;
    sendMessage: (content: string, replyToId?: string) => void;
    handleFileUpload: (file: File) => Promise<void>;
    handleCreateGroup: (name: string) => Promise<void>;
    handleInvite: (userID: string) => Promise<void>;
    forwardMessage: (message: Message, targetChat: ChatItem) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null)
    const [contacts, setContacts] = useState<ChatItem[]>([])
    const [groups, setGroups] = useState<ChatItem[]>([])
    const [messages, setMessages] = useState<Message[]>([])
    const [ws, setWs] = useState<WebSocket | null>(null)
    const [onlineUsers, setOnlineUsers] = useState<Record<string, boolean>>({})
    const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null)
    const [notifications, setNotifications] = useState<any[]>([])
    const [typingUsers, setTypingUsers] = useState<Record<string, string>>({})
    const [lastMessages, setLastMessages] = useState<Record<string, Message>>({})
    const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
    const typingTimeouts = useRef<Record<string, NodeJS.Timeout>>({})
    const toast = useToast()
    const router = useRouter()
    const selectedChatRef = useRef<ChatItem | null>(null)

    useEffect(() => {
        selectedChatRef.current = selectedChat
    }, [selectedChat])

    const refreshData = async () => {
        const token = Cookies.get('token')
        const storedUser = localStorage.getItem('user')
        if (!token || !storedUser) return;

        try {
            const parsedUser = JSON.parse(storedUser)
            setUser(parsedUser)

            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            const [contactsRes, groupsRes] = await Promise.all([
                axios.get(`${apiBase}/users`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${apiBase}/users/${parsedUser.id}/groups`, { headers: { Authorization: `Bearer ${token}` } })
            ])

            if (Array.isArray(contactsRes.data)) {
                setContacts(contactsRes.data
                    .filter((u: any) => u.id !== parsedUser.id)
                    .map((u: any) => ({ ...u, isGroup: false }))
                )
            }
            if (Array.isArray(groupsRes.data)) {
                setGroups(groupsRes.data.map((g: any) => ({ ...g, isGroup: true })))
            }
        } catch (err) {
            console.error('Error refreshing data:', err)
        }
    }

    const pathname = usePathname()

    useEffect(() => {
        refreshData()
    }, [pathname])

    useEffect(() => {
        if (!user) return;

        let socket: WebSocket | null = null;
        let reconnectTimeout: NodeJS.Timeout;
        let pingInterval: NodeJS.Timeout;

        const connectWS = () => {
            const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8080/ws'
            socket = new WebSocket(`${wsUrl}?token=${Cookies.get('token')}`)

            socket.onopen = () => {
                setWs(socket)
                pingInterval = setInterval(() => {
                    if (socket?.readyState === WebSocket.OPEN) {
                        socket.send(JSON.stringify({ type: 'ping' }));
                    }
                }, 30000);
            }

            socket.onmessage = (event) => {
                const rawData = event.data.toString();
                const frames = rawData.split('\n').filter((l: string) => l.trim() !== '');

                frames.forEach((rawMsg: string) => {
                    try {
                        const msg: any = JSON.parse(rawMsg)
                        if (msg.type === 'notification') {
                            setNotifications(prev => [{ ...msg, id: Date.now() }, ...prev])
                            return
                        }
                        if (msg.type === 'typing') {
                            const chatKey = msg.group_id || msg.sender_id;

                            // Don't show typing for yourself
                            if (msg.sender_id === user?.id) return;

                            setTypingUsers(prev => ({ ...prev, [chatKey]: msg.sender_name }));

                            if (typingTimeouts.current[chatKey]) {
                                clearTimeout(typingTimeouts.current[chatKey]);
                            }
                            typingTimeouts.current[chatKey] = setTimeout(() => {
                                setTypingUsers(prev => {
                                    const newState = { ...prev };
                                    delete newState[chatKey];
                                    return newState;
                                });
                            }, 3000);
                            return
                        }
                        if (msg.type === 'user_status') {
                            setOnlineUsers(prev => ({ ...prev, [msg.sender_id]: msg.content === 'online' }))
                            return
                        }
                        if (String(msg.sender_id) === String(user.id)) return;

                        // Decrypt before processing if it's a direct message text
                        if (!msg.group_id && msg.type === 'text') {
                            try {
                                if (msg.content.length > 50 && !msg.content.includes(' ')) {
                                    const decrypted = decryptMessage(msg.content, user.private_key);
                                    if (decrypted !== 'Decryption Error') {
                                        msg.content = decrypted;
                                    }
                                }
                                if (msg.reply_to && msg.reply_to.type === 'text' && msg.reply_to.content.length > 50 && !msg.reply_to.content.includes(' ')) {
                                    const decryptedReply = decryptMessage(msg.reply_to.content, user.private_key);
                                    if (decryptedReply !== 'Decryption Error') {
                                        msg.reply_to.content = decryptedReply;
                                    }
                                }
                            } catch (e) { console.error('Decryption failed on arrival', e) }
                        }

                        const currentChat = selectedChatRef.current
                        const isForCurrent = currentChat && (
                            (msg.group_id && String(msg.group_id) === String(currentChat.id)) ||
                            (!msg.group_id && (
                                (String(msg.sender_id) === String(currentChat.id) && String(msg.receiver_id) === String(user.id)) ||
                                (String(msg.sender_id) === String(user.id) && String(msg.receiver_id) === String(currentChat.id))
                            ))
                        );

                        // Update last message
                        const chatKey = msg.group_id || msg.sender_id;
                        setLastMessages(prev => ({ ...prev, [chatKey]: msg }));

                        if (isForCurrent) {
                            setMessages(prev => {
                                const exists = prev.find(m => m.id === msg.id);
                                if (exists) {
                                    return prev.map(m => m.id === msg.id ? msg : m);
                                }
                                return [...prev, msg];
                            })
                        } else {
                            setNotifications(prev => [{ ...msg, id: Date.now(), isUnreadChat: true }, ...prev])
                            setUnreadCounts(prev => ({ ...prev, [chatKey]: (prev[chatKey] || 0) + 1 }));
                        }
                    } catch (e) { console.error(e) }
                });
            }

            socket.onclose = () => {
                setWs(null)
                clearInterval(pingInterval)
                reconnectTimeout = setTimeout(connectWS, 3000)
            }
        }

        connectWS()
        return () => {
            socket?.close()
            clearTimeout(reconnectTimeout)
            clearInterval(pingInterval)
        }
    }, [user])

    useEffect(() => {
        if (!selectedChat || !user) {
            setMessages([])
            return
        }
        const fetchHistory = async () => {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            try {
                const resp = await axios.get(`${apiBase}/messages/history`, {
                    params: { user_id: user.id, target_id: selectedChat.id, is_group: selectedChat.isGroup }
                })
                const history = resp.data.map((msg: Message) => {
                    if (!msg.group_id && msg.type === 'text') {
                        try {
                            // Decrypt main content
                            if (msg.content.length > 50 && !msg.content.includes(' ')) {
                                const decrypted = decryptMessage(msg.content, user.private_key)
                                if (decrypted !== 'Decryption Error') {
                                    msg.content = decrypted
                                }
                            }
                            // Decrypt reply content
                            if (msg.reply_to && msg.reply_to.type === 'text' && msg.reply_to.content.length > 50 && !msg.reply_to.content.includes(' ')) {
                                const decryptedReply = decryptMessage(msg.reply_to.content, user.private_key)
                                if (decryptedReply !== 'Decryption Error') {
                                    msg.reply_to.content = decryptedReply
                                }
                            }
                        } catch (e) { }
                    }
                    return msg
                })
                setMessages(history)
                if (history.length > 0) {
                    setLastMessages(prev => ({ ...prev, [selectedChat.id]: history[history.length - 1] }))
                    setUnreadCounts(prev => ({ ...prev, [selectedChat.id]: 0 }))
                }
            } catch (err) { console.error(err) }
        }
        fetchHistory()
    }, [selectedChat, user])

    const markAsRead = (chatId: string) => {
        setUnreadCounts(prev => ({ ...prev, [chatId]: 0 }))
    }

    const sendMessage = (content: string, replyToId?: string) => {
        if (!ws || !user || !selectedChat) return
        let encrypted = content
        if (!selectedChat.isGroup && selectedChat.public_key) {
            encrypted = encryptMessage(content, selectedChat.public_key)
        }

        let replyToMsg: Message | undefined;
        if (replyToId) {
            replyToMsg = messages.find(m => m.id === replyToId);
        }

        const msg: Message = {
            type: 'text',
            content: encrypted,
            receiver_id: selectedChat.isGroup ? "" : selectedChat.id,
            group_id: selectedChat.isGroup ? selectedChat.id : "",
            sender_id: user.id,
            sender_name: user.username,
            reply_to_id: replyToId,
            reply_to: replyToMsg,
        }
        ws.send(JSON.stringify(msg))
        const finalMsg = { ...msg, content, created_at: new Date().toISOString() };
        setMessages(prev => [...prev, finalMsg])
        setLastMessages(prev => ({ ...prev, [selectedChat.id]: finalMsg }))
    }

    const handleFileUpload = async (file: File) => {
        if (!selectedChat || !user || !ws) return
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
            ws.send(JSON.stringify(msg))
            setMessages(prev => [...prev, { ...msg, created_at: new Date().toISOString() }])
        } catch (err) { toast({ title: 'Upload failed', status: 'error' }) }
    }

    const handleCreateGroup = async (name: string) => {
        if (!user) return
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            const resp = await axios.post(`${apiBase}/groups`, { name, creator_id: user.id })
            setGroups(prev => [...prev, { ...resp.data, isGroup: true }])
        } catch (err) { toast({ title: 'Error creating group', status: 'error' }) }
    }

    const handleInvite = async (userID: string) => {
        if (!selectedChat) return
        try {
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
            await axios.post(`${apiBase}/groups/${selectedChat.id}/invite`, { user_id: userID })
            toast({ title: 'User invited', status: 'success' })
        } catch (err) { toast({ title: 'Failed to invite user', status: 'error' }) }
    }

    const forwardMessage = (message: Message, targetChat: ChatItem) => {
        if (!ws || !user) return

        let contentToSend = message.content
        if (!targetChat.isGroup && targetChat.public_key) {
            contentToSend = encryptMessage(message.content, targetChat.public_key)
        }

        const msg: Message = {
            type: message.type,
            content: contentToSend,
            receiver_id: targetChat.isGroup ? "" : targetChat.id,
            group_id: targetChat.isGroup ? targetChat.id : "",
            sender_id: user.id,
            sender_name: user.username,
            is_forwarded: true,
            forwarded_from: message.sender_name,
            file_url: message.file_url,
            file_name: message.file_name,
        }

        ws.send(JSON.stringify(msg))
        if (selectedChatRef.current && selectedChatRef.current.id === targetChat.id) {
            setMessages(prev => [...prev, { ...msg, content: message.content, created_at: new Date().toISOString() }])
        }

        toast({ title: `Message forwarded to ${targetChat.name || targetChat.username}`, status: 'success', duration: 2000 })
    }

    const sendTyping = (isGroup: boolean, targetId: string) => {
        if (!ws || !user) return;
        ws.send(JSON.stringify({
            type: 'typing',
            sender_id: user.id,
            sender_name: user.username,
            group_id: isGroup ? targetId : "",
            receiver_id: isGroup ? "" : targetId,
            content: ""
        }));
    }

    const handleLogout = () => {
        Cookies.remove('token')
        localStorage.removeItem('user')
        setUser(null)
        window.location.href = '/login'
    }

    return (
        <ChatContext.Provider value={{
            user, contacts, setContacts, groups, setGroups, messages, setMessages,
            onlineUsers, ws, selectedChat, setSelectedChat, notifications, setNotifications,
            typingUsers, lastMessages, unreadCounts, sendTyping, markAsRead,
            handleLogout, refreshData, sendMessage, handleFileUpload, handleCreateGroup, handleInvite, forwardMessage
        }}>
            {children}
        </ChatContext.Provider>
    )
}

export const useChat = () => {
    const context = useContext(ChatContext)
    if (context === undefined) throw new Error('useChat must be used within a ChatProvider')
    return context
}

