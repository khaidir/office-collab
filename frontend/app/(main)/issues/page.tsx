'use client'

import React from 'react'
import {
    Box,
    Heading,
    Text,
    VStack,
    HStack,
    Badge,
    Button,
    Flex,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Avatar,
    IconButton,
    Tag,
} from '@chakra-ui/react'
import { Plus, Filter, SortDesc, MoreHorizontal, AlertCircle, Clock, CheckCircle2 } from 'lucide-react'

const issues = [
    { id: 'ISS-101', title: 'Login page styling inconsistency', priority: 'High', status: 'Open', assignee: 'Sarah W.', created: '2 hours ago' },
    { id: 'ISS-102', title: 'API performance optimization', priority: 'Medium', status: 'In Progress', assignee: 'Michael C.', created: '5 hours ago' },
    { id: 'ISS-103', title: 'Add missing unit tests for chat hub', priority: 'Low', status: 'Review', assignee: 'David M.', created: '1 day ago' },
    { id: 'ISS-104', title: 'Mobile responsive bugs on dashboard', priority: 'High', status: 'Open', assignee: 'Emily D.', created: '1 day ago' },
    { id: 'ISS-105', title: 'Update documentation for deployment', priority: 'Medium', status: 'Completed', assignee: 'Alex J.', created: '2 days ago' },
]

export default function IssuesPage() {
    return (
        <Box p={8} h="full" w="full" bg="gray.50/30" overflowY="auto">
            <Flex justify="space-between" align="center" mb={10}>
                <VStack align="start" spacing={1}>
                    <Heading size="lg" fontWeight="900" bgGradient="linear(to-r, teal.500, blue.600)" bgClip="text">Project Issues</Heading>
                    <Text color="gray.500" fontWeight="600" fontSize="sm">Track and manage bugs and tasks across your projects</Text>
                </VStack>
                <HStack spacing={4}>
                    <Button leftIcon={<Filter size={18} />} variant="outline" bg="white" borderRadius="2xl">Filter</Button>
                    <Button colorScheme="teal" leftIcon={<Plus size={18} />} borderRadius="2xl" px={6} shadow="lg">Create Issue</Button>
                </HStack>
            </Flex>

            <HStack spacing={4} mb={8}>
                <Tag size="lg" variant="subtle" colorScheme="blue" borderRadius="full" px={4} py={2} fontWeight="800">Total: 48</Tag>
                <Tag size="lg" variant="subtle" colorScheme="orange" borderRadius="full" px={4} py={2} fontWeight="800">Open: 12</Tag>
                <Tag size="lg" variant="subtle" colorScheme="teal" borderRadius="full" px={4} py={2} fontWeight="800">In Progress: 8</Tag>
                <Tag size="lg" variant="subtle" colorScheme="green" borderRadius="full" px={4} py={2} fontWeight="800">Completed: 28</Tag>
            </HStack>

            <Box bg="white" p={2} borderRadius="3xl" shadow="sm" border="1px solid" borderColor="gray.100" overflow="hidden">
                <Table variant="simple">
                    <Thead bg="gray.50/50">
                        <Tr>
                            <Th color="gray.400" py={5}>Issue ID</Th>
                            <Th color="gray.400" py={5}>Title</Th>
                            <Th color="gray.400" py={5}>Priority</Th>
                            <Th color="gray.400" py={5}>Status</Th>
                            <Th color="gray.400" py={5}>Assignee</Th>
                            <Th color="gray.400" py={5}>Created</Th>
                            <Th py={5}></Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        {issues.map((issue) => (
                            <Tr key={issue.id} _hover={{ bg: 'gray.50/50' }} transition="all 0.2s">
                                <Td py={6} fontWeight="800" color="teal.600" fontSize="sm">{issue.id}</Td>
                                <Td py={6} fontWeight="700" color="gray.700">{issue.title}</Td>
                                <Td py={6}>
                                    <Badge
                                        colorScheme={issue.priority === 'High' ? 'red' : issue.priority === 'Medium' ? 'orange' : 'blue'}
                                        borderRadius="full" px={3} py={0.5} textTransform="none" fontSize="xs" fontWeight="800"
                                    >
                                        {issue.priority}
                                    </Badge>
                                </Td>
                                <Td py={6}>
                                    <HStack spacing={2}>
                                        {issue.status === 'Open' ? <AlertCircle size={14} color="#ED8936" /> :
                                            issue.status === 'In Progress' ? <Clock size={14} color="#3182CE" /> :
                                                <CheckCircle2 size={14} color="#38A169" />}
                                        <Text fontWeight="700" color="gray.600" fontSize="sm">{issue.status}</Text>
                                    </HStack>
                                </Td>
                                <Td py={6}>
                                    <HStack spacing={2}>
                                        <Avatar size="xs" name={issue.assignee} borderRadius="md" />
                                        <Text fontWeight="600" color="gray.600" fontSize="sm">{issue.assignee}</Text>
                                    </HStack>
                                </Td>
                                <Td py={6} fontSize="xs" color="gray.400" fontWeight="700">{issue.created}</Td>
                                <Td py={6} textAlign="right">
                                    <IconButton aria-label="more" icon={<MoreHorizontal size={18} />} variant="ghost" size="sm" color="gray.300" />
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            </Box>
        </Box>
    )
}
