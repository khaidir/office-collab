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
import forge from 'node-forge'

export default function Register() {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const toast = useToast()
    const router = useRouter()

    const handleRegister = async () => {
        setLoading(true)
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080'

        try {
            // Generate RSA key pair for E2EE
            const keypair = await new Promise<forge.pki.rsa.KeyPair>((resolve, reject) => {
                forge.pki.rsa.generateKeyPair({ bits: 2048, workers: 2 }, (err, pair) => {
                    if (err) reject(err);
                    else resolve(pair);
                });
            });

            const publicKeyPem = forge.pki.publicKeyToPem(keypair.publicKey);
            const privateKeyPem = forge.pki.privateKeyToPem(keypair.privateKey);

            await axios.post(`${apiBase}/register`, {
                username,
                email,
                password,
                public_key: publicKeyPem,
                private_key: privateKeyPem,
            })

            toast({
                title: 'Registration Successful',
                status: 'success',
                duration: 3000,
            })
            router.push('/login')
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.response?.data?.error || 'Failed to register',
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
                        position="absolute" top="-10%" left="-10%" w="150px" h="150px"
                        bg="teal.50" borderRadius="full" zIndex={0}
                    />

                    <VStack spacing={6} align="stretch" position="relative" zIndex={1}>
                        <VStack align="start" spacing={1}>
                            <Text fontWeight="800" fontSize="3xl" bgGradient="linear(to-r, teal.400, blue.500)" bgClip="text">
                                Create Account
                            </Text>
                            <Text color="gray.500" fontSize="md">Join our secure messaging platform</Text>
                        </VStack>

                        <VStack spacing={4}>
                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="bold" color="gray.600">Username</FormLabel>
                                <Input
                                    placeholder="your_name"
                                    borderRadius="xl"
                                    bg="gray.50"
                                    border="1px solid"
                                    borderColor="gray.100"
                                    h="50px"
                                    _focus={{ borderColor: "teal.300", bg: "white", boxShadow: "sm" }}
                                    value={username}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                                />
                            </FormControl>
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
                                    placeholder="Create a strong password"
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

                        <VStack spacing={3}>
                            <Button
                                colorScheme="teal"
                                size="lg"
                                w="full"
                                h="55px"
                                borderRadius="xl"
                                onClick={handleRegister}
                                isLoading={loading}
                                loadingText="Generating Security Keys..."
                                boxShadow="0 8px 20px rgba(49, 151, 149, 0.3)"
                                _hover={{ transform: "translateY(-2px)", boxShadow: "0 12px 24px rgba(49, 151, 149, 0.4)" }}
                                _active={{ transform: "translateY(0)" }}
                            >
                                Get Started
                            </Button>
                            <Text fontSize="xs" color="gray.400" textAlign="center">
                                By signing up, you agree to our terms and privacy policy.
                            </Text>
                        </VStack>

                        <HStack justify="center" pt={0}>
                            <Text fontSize="sm" color="gray.500">
                                Already have an account?
                            </Text>
                            <Button variant="link" colorScheme="teal" fontSize="sm" fontWeight="bold" onClick={() => router.push('/login')}>
                                Sign In
                            </Button>
                        </HStack>
                    </VStack>
                </Box>
            </Container>
        </Flex>
    )
}
