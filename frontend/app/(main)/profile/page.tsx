'use client'

import React, { useState, useEffect } from 'react'
import {
    Box,
    VStack,
    Heading,
    Text,
    Avatar,
    HStack,
    Divider,
    Button,
    SimpleGrid,
    Icon,
    Badge,
    Flex,
    IconButton,
} from '@chakra-ui/react'
import { Mail, Phone, MapPin, Calendar, Edit3, Camera } from 'lucide-react'

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
    }, [])

    if (!user) return null

    return (
        <Box p={8} h="full" w="full" bg="gray.50/30" overflowY="auto">
            <Box bg="white" p={0} borderRadius="4xl" shadow="sm" border="1px solid" borderColor="gray.100" overflow="hidden">
                {/* Header Background */}
                <Box h="200px" bgGradient="linear(to-r, teal.400, blue.500)" />

                <Box px={10} pb={10} position="relative">
                    {/* Avatar and Action Button */}
                    <Flex justify="space-between" align="end" mt="-60px" mb={8}>
                        <Box position="relative">
                            <Avatar
                                size="2xl"
                                name={user.username}
                                border="6px solid white"
                                shadow="xl"
                                bg="teal.500"
                            />
                            <IconButton
                                aria-label="Change photo"
                                icon={<Camera size={18} />}
                                position="absolute"
                                bottom="4px"
                                right="4px"
                                colorScheme="teal"
                                borderRadius="full"
                                size="sm"
                                shadow="lg"
                            />
                        </Box>
                        <Button colorScheme="teal" leftIcon={<Edit3 size={18} />} borderRadius="2xl" px={8} shadow="lg">Edit Profile</Button>
                    </Flex>

                    <VStack align="start" spacing={6}>
                        <Box>
                            <Heading size="xl" fontWeight="900" color="gray.800" mb={1}>{user.username}</Heading>
                        </Box>

                        <HStack spacing={6} color="gray.500" fontWeight="700" fontSize="sm">
                            <HStack><Icon as={Mail} size={16} /><Text>{user.email || 'user@example.com'}</Text></HStack>
                            <HStack><Icon as={MapPin} size={16} /><Text>Jakarta, Indonesia</Text></HStack>
                            <HStack><Icon as={Calendar} size={16} /><Text>Joined Oct 2023</Text></HStack>
                        </HStack>

                        <Divider borderColor="gray.100" />

                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={10} w="full">
                            <VStack align="start" spacing={4}>
                                <Heading size="sm" color="gray.800" fontWeight="800">About Me</Heading>
                                <Text color="gray.600" fontWeight="600" lineHeight="tall">
                                    Passionate designer focusing on creating beautiful and functional user experiences.
                                    I love building tools that empower people to collaborate more effectively.
                                </Text>
                            </VStack>
                            <VStack align="start" spacing={4}>
                                <Heading size="sm" color="gray.800" fontWeight="800">Skills</Heading>
                                <HStack wrap="wrap" spacing={2}>
                                    {['UI Design', 'React', 'TypeScript', 'Node.js', 'User Research'].map(skill => (
                                        <Badge key={skill} colorScheme="teal" variant="subtle" borderRadius="full" px={4} py={1} textTransform="none" fontWeight="800">
                                            {skill}
                                        </Badge>
                                    ))}
                                </HStack>
                            </VStack>
                        </SimpleGrid>
                    </VStack>
                </Box>
            </Box>
        </Box>
    )
}
