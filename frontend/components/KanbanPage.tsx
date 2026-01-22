'use client'

import React from 'react'
import {
    Box,
    Heading,
    Flex,
    Text,
    VStack,
    HStack,
    IconButton,
    Spacer,
    Tag,
    Button,
} from '@chakra-ui/react'
import { Plus, MoreHorizontal } from 'lucide-react'

const columns = [
    {
        id: 'todo',
        title: 'To Do',
        tasks: [
            { id: 1, title: 'Design landing page', priority: 'High' },
            { id: 2, title: 'Fix login bug', priority: 'Medium' },
        ]
    },
    {
        id: 'inprogress',
        title: 'In Progress',
        tasks: [
            { id: 3, title: 'Setup database', priority: 'Critical' },
        ]
    },
    {
        id: 'review',
        title: 'Review',
        tasks: [
            { id: 4, title: 'API Documentation', priority: 'Low' },
        ]
    },
    {
        id: 'done',
        title: 'Done',
        tasks: [
            { id: 5, title: 'Initial setup', priority: 'Done' },
        ]
    }
]

export default function KanbanPage() {
    return (
        <Box p={8} h="full" w="full">
            <HStack justify="space-between" mb={8}>
                <VStack align="start" spacing={1}>
                    <Heading size="lg">Kanban Board</Heading>
                    <Text color="gray.500">Track task progress visually</Text>
                </VStack>
                <IconButton aria-label="Add task" icon={<Plus size={20} />} colorScheme="teal" borderRadius="xl" />
            </HStack>

            <Flex gap={6} h="calc(100% - 120px)" overflowX="auto" pb={4} align="stretch">
                {columns.map((col) => (
                    <Box key={col.id} minW="300px" bg="gray.50" p={4} borderRadius="2xl">
                        <HStack mb={4} px={2}>
                            <Heading size="sm" color="gray.600">{col.title}</Heading>
                            <Spacer />
                            <Text fontSize="xs" fontWeight="bold" bg="gray.200" px={2} borderRadius="full">
                                {col.tasks.length}
                            </Text>
                        </HStack>

                        <VStack spacing={4} align="stretch">
                            {col.tasks.map((task) => (
                                <Box
                                    key={task.id}
                                    bg="white"
                                    p={4}
                                    borderRadius="xl"
                                    shadow="sm"
                                    border="1px solid"
                                    borderColor="gray.100"
                                    cursor="pointer"
                                    _hover={{ shadow: 'md' }}
                                >
                                    <HStack mb={2}>
                                        <Tag size="sm" colorScheme={getPriorityColor(task.priority)} variant="subtle" borderRadius="full">
                                            {task.priority}
                                        </Tag>
                                        <Spacer />
                                        <IconButton size="xs" aria-label="Options" icon={<MoreHorizontal size={14} />} variant="ghost" />
                                    </HStack>
                                    <Text fontWeight="bold" fontSize="sm">{task.title}</Text>
                                </Box>
                            ))}
                            <Button
                                variant="ghost"
                                size="sm"
                                leftIcon={<Plus size={16} />}
                                justifyContent="start"
                                color="gray.500"
                            >
                                Add Task
                            </Button>
                        </VStack>
                    </Box>
                ))}
            </Flex>
        </Box>
    )
}

function getPriorityColor(p: string) {
    switch (p) {
        case 'Critical': return 'red'
        case 'High': return 'orange'
        case 'Medium': return 'yellow'
        case 'Low': return 'blue'
        case 'Done': return 'green'
        default: return 'gray'
    }
}
