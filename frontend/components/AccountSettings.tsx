'use client'

import React, { useState, useEffect } from 'react'
import {
    Box,
    VStack,
    Heading,
    Text,
    FormControl,
    FormLabel,
    Input,
    Button,
    Card,
    CardBody,
    Avatar,
    HStack,
    useToast,
    Divider,
    IconButton,
    SimpleGrid,
} from '@chakra-ui/react'
import { Edit3 } from 'lucide-react'

export default function AccountSettings() {
    const [user, setUser] = useState<any>(null)
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const toast = useToast()

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
            const parsed = JSON.parse(storedUser)
            setUser(parsed)
            setUsername(parsed.username)
            setEmail(parsed.email || '')
        }
    }, [])

    const handleUpdate = () => {
        // Mock update logic
        toast({
            title: 'Profile Updated',
            description: 'Your account information has been saved.',
            status: 'success',
            duration: 3000,
        })
    }

    if (!user) return null

    return (
        <Box p={8} w="full" mx="auto" bg="gray.50/30" minH="full">
            <VStack align="start" spacing={1} mb={10}>
                <Heading size="lg" fontWeight="900" bgGradient="linear(to-r, teal.500, blue.600)" bgClip="text">Account Settings</Heading>
                <Text color="gray.500" fontWeight="600" fontSize="sm">Manage your profile and security preferences</Text>
            </VStack>

            <Card variant="outline" borderRadius="4xl" shadow="sm" border="1px solid" borderColor="gray.100" bg="white" overflow="hidden">
                <CardBody p={10}>
                    <VStack spacing={10} align="stretch">
                        <HStack spacing={8}>
                            <Box position="relative">
                                <Avatar size="2xl" name={username} bg="teal.500" borderRadius="3xl" shadow="xl" />
                                <IconButton
                                    aria-label="Edit avatar"
                                    icon={<Edit3 size={16} />}
                                    size="sm"
                                    colorScheme="teal"
                                    borderRadius="full"
                                    position="absolute"
                                    bottom="-2"
                                    right="-2"
                                    shadow="lg"
                                />
                            </Box>
                            <VStack align="start" spacing={1}>
                                <Heading size="md" fontWeight="900" color="gray.800">{username}</Heading>
                                <Text color="gray.500" fontWeight="700">{email || 'No email provided'}</Text>
                                <HStack mt={3} spacing={3}>
                                    <Button size="sm" variant="solid" colorScheme="teal" borderRadius="xl" px={6}>Change Photo</Button>
                                    <Button size="sm" variant="outline" colorScheme="gray" borderRadius="xl">Remove</Button>
                                </HStack>
                            </VStack>
                        </HStack>

                        <Divider borderColor="gray.50" />

                        <VStack spacing={6}>
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} w="full">
                                <FormControl>
                                    <FormLabel fontWeight="800" fontSize="sm" color="gray.600" mb={2}>Username</FormLabel>
                                    <Input
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        borderRadius="2xl"
                                        bg="gray.50"
                                        border="none"
                                        py={6}
                                        fontWeight="600"
                                        _focus={{ bg: 'white', shadow: 'md', ring: 2, ringColor: 'teal.100' }}
                                    />
                                </FormControl>

                                <FormControl>
                                    <FormLabel fontWeight="800" fontSize="sm" color="gray.600" mb={2}>Email Address</FormLabel>
                                    <Input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        borderRadius="2xl"
                                        bg="gray.50"
                                        border="none"
                                        py={6}
                                        fontWeight="600"
                                        _focus={{ bg: 'white', shadow: 'md', ring: 2, ringColor: 'teal.100' }}
                                    />
                                </FormControl>
                            </SimpleGrid>

                            <Divider py={2} borderColor="transparent" />
                            <Heading size="xs" textTransform="uppercase" letterSpacing="wider" color="gray.400" w="full" mb={2}>Security</Heading>

                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} w="full">
                                <FormControl>
                                    <FormLabel fontWeight="800" fontSize="sm" color="gray.600" mb={2}>Current Password</FormLabel>
                                    <Input type="password" placeholder="********" borderRadius="2xl" bg="gray.50" border="none" py={6} />
                                </FormControl>

                                <FormControl>
                                    <FormLabel fontWeight="800" fontSize="sm" color="gray.600" mb={2}>New Password</FormLabel>
                                    <Input type="password" placeholder="Enter new password" borderRadius="2xl" bg="gray.50" border="none" py={6} />
                                </FormControl>
                            </SimpleGrid>
                        </VStack>

                        <Button
                            colorScheme="teal"
                            size="lg"
                            borderRadius="2xl"
                            onClick={handleUpdate}
                            w="full"
                            py={8}
                            shadow="lg"
                            fontWeight="900"
                            _hover={{ transform: 'translateY(-2px)', shadow: 'xl' }}
                            transition="all 0.3s"
                        >
                            Save All Changes
                        </Button>
                    </VStack>
                </CardBody>
            </Card>
        </Box>
    )
}
