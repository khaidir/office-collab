'use client'

import React from 'react'
import {
    Box,
    Heading,
    Text,
    SimpleGrid,
    VStack,
    HStack,
    Avatar,
    AvatarGroup,
    Badge,
    Button,
    Flex,
    IconButton,
    Divider,
} from '@chakra-ui/react'
import { MessageSquare, Users, MoreHorizontal, Plus, Settings } from 'lucide-react'
import { useRouter } from 'next/navigation'

const groups = [
    { id: 1, name: 'Marketing Team', description: 'Discussion about Q4 marketing strategy', members: 12, messages: 156, type: 'public' },
    { id: 2, name: 'Product Design', description: 'Design reviews and feedback', members: 8, messages: 42, type: 'private' },
    { id: 3, name: 'Engineering', description: 'Backend and frontend synchronisation', members: 24, messages: 890, type: 'private' },
    { id: 4, name: 'General', description: 'Company-wide announcements', members: 48, messages: 12, type: 'public' },
]

export default function GroupsPage() {
    const router = useRouter()

    return (
        <Box p={8} h="full" w="full" bg="gray.50/30" overflowY="auto">
            <Flex justify="space-between" align="center" mb={10}>
                <VStack align="start" spacing={1}>
                    <Heading size="lg" fontWeight="900" bgGradient="linear(to-r, blue.500, teal.600)" bgClip="text">Collaboration Groups</Heading>
                    <Text color="gray.500" fontWeight="600" fontSize="sm">Join and manage team discussion groups</Text>
                </VStack>
                <HStack spacing={4}>
                    <Button leftIcon={<Settings size={18} />} variant="outline" bg="white" borderRadius="2xl">Manage</Button>
                    <Button colorScheme="blue" leftIcon={<Plus size={18} />} borderRadius="2xl" px={6} shadow="lg">New Group</Button>
                </HStack>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8}>
                {groups.map((group) => (
                    <Box
                        key={group.id}
                        bg="white"
                        p={8}
                        borderRadius="4xl"
                        shadow="sm"
                        border="1px solid"
                        borderColor="gray.100"
                        transition="all 0.3s cubic-bezier(.175,.885,.32,1.275)"
                        _hover={{ shadow: '2xl', transform: 'translateY(-6px)', borderColor: 'blue.100' }}
                    >
                        <Flex justify="space-between" align="start" mb={6}>
                            <Box bg="blue.50" p={4} borderRadius="2xl">
                                <Users size={24} color="#3182CE" />
                            </Box>
                            <IconButton aria-label="options" icon={<MoreHorizontal size={20} />} variant="ghost" size="sm" color="gray.300" />
                        </Flex>

                        <Heading size="md" mb={2} fontWeight="900" color="gray.800">{group.name}</Heading>
                        <Text color="gray.500" fontWeight="600" fontSize="sm" mb={6} noOfLines={2}>{group.description}</Text>

                        <HStack justify="space-between" mb={6}>
                            <HStack>
                                <AvatarGroup size="sm" max={3}>
                                    {[1, 2, 3, 4, 5].map(i => <Avatar key={i} name={`Member ${i}`} />)}
                                </AvatarGroup>
                                <Text fontSize="xs" color="gray.400" fontWeight="800">+{group.members - 3} others</Text>
                            </HStack>
                            <Badge colorScheme={group.type === 'public' ? 'green' : 'purple'} borderRadius="full" px={3} py={0.5} textTransform="none" fontSize="10px" fontWeight="800">
                                {group.type}
                            </Badge>
                        </HStack>

                        <Divider mb={6} />

                        <HStack justify="space-between">
                            <HStack spacing={4} color="gray.400">
                                <HStack spacing={1.5}><MessageSquare size={14} /><Text fontSize="xs" fontWeight="800">{group.messages}</Text></HStack>
                                <HStack spacing={1.5}><Users size={14} /><Text fontSize="xs" fontWeight="800">{group.members}</Text></HStack>
                            </HStack>
                            <Button size="sm" colorScheme="blue" variant="ghost" borderRadius="xl" fontWeight="800" _hover={{ bg: 'blue.50' }} onClick={() => router.push(`/chat`)}>
                                Open Chat
                            </Button>
                        </HStack>
                    </Box>
                ))}
            </SimpleGrid>
        </Box>
    )
}
