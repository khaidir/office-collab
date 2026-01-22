'use client'

import { useState, ChangeEvent } from 'react'
import {
    Box,
    Button,
    FormControl,
    FormLabel,
    Input,
    VStack,
    Heading,
    Text,
    useToast,
    Container,
    Flex,
    HStack,
} from '@chakra-ui/react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const toast = useToast()
    const router = useRouter()

    const handleLogin = async () => {
        setLoading(true)
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'
        try {
            const resp = await axios.post(`${apiBase}/login`, {
                email,
                password,
            })
            const { token, user } = resp.data
            Cookies.set('token', token)
            localStorage.setItem('user', JSON.stringify(user))
            if (user.private_key) {
                localStorage.setItem('privateKey', user.private_key)
            }

            toast({
                title: 'Login Successful',
                status: 'success',
            })
            router.push('/chat')
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.response?.data?.error || 'Failed to login',
                status: 'error',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Flex minH="100vh" align="center" justify="center" bg="gray.50" p={4}>
            <Container maxW="md" p={0}>
                <Box
                    p={{ base: 8, md: 10 }}
                    borderRadius="3xl"
                    bg="white"
                    boxShadow="2xl"
                    w="full"
                    position="relative"
                    overflow="hidden"
                >
                    <Box
                        position="absolute" top="-10%" right="-10%" w="150px" h="150px"
                        bg="teal.50" borderRadius="full" zIndex={0}
                    />

                    <VStack spacing={6} align="stretch" position="relative" zIndex={1}>
                        <VStack align="start" spacing={1}>
                            <Text fontWeight="800" fontSize="3xl" bgGradient="linear(to-r, teal.400, blue.500)" bgClip="text">
                                Welcome Back
                            </Text>
                            <Text color="gray.500" fontSize="md">Log in to continue your secure chats</Text>
                        </VStack>

                        <VStack spacing={4}>
                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Email Address</FormLabel>
                                <Input
                                    type="email"
                                    placeholder="name@example.com"
                                    borderRadius="xl"
                                    bg="gray.50"
                                    border="1px solid"
                                    borderColor="gray.100"
                                    h="50px"
                                    _focus={{ borderColor: "teal.300", bg: "white", boxShadow: "sm" }}
                                    value={email}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                />
                            </FormControl>
                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Password</FormLabel>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    borderRadius="xl"
                                    bg="gray.50"
                                    border="1px solid"
                                    borderColor="gray.100"
                                    h="50px"
                                    _focus={{ borderColor: "teal.300", bg: "white", boxShadow: "sm" }}
                                    value={password}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                                />
                            </FormControl>
                        </VStack>

                        <Button
                            colorScheme="teal"
                            size="lg"
                            w="full"
                            h="55px"
                            borderRadius="xl"
                            onClick={handleLogin}
                            isLoading={loading}
                            boxShadow="0 8px 20px rgba(49, 151, 149, 0.3)"
                            _hover={{ transform: "translateY(-2px)", boxShadow: "0 12px 24px rgba(49, 151, 149, 0.4)" }}
                            _active={{ transform: "translateY(0)" }}
                        >
                            Sign In
                        </Button>

                        <HStack justify="center" pt={2}>
                            <Text fontSize="sm" color="gray.500">
                                New here?
                            </Text>
                            <Button variant="link" colorScheme="teal" fontSize="sm" fontWeight="bold" onClick={() => router.push('/register')}>
                                Create an account
                            </Button>
                        </HStack>
                    </VStack>
                </Box>
            </Container>
        </Flex>
    )
}
