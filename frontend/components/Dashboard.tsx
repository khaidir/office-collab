'use client'

import React, { useState, useEffect } from 'react'
import {
    Box,
    SimpleGrid,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    StatArrow,
    Text,
    Flex,
    Heading,
    Icon,
    Avatar,
    VStack,
    HStack,
    Checkbox,
    Badge,
    Divider,
    Button,
} from '@chakra-ui/react'
import {
    Users,
    MessageSquare,
    Briefcase,
    CheckCircle,
    TrendingUp,
    ListTodo,
    PieChart as PieChartIcon,
    Plus,
} from 'lucide-react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
} from 'recharts'

const data = [
    { name: 'Mon', messages: 400, projects: 24 },
    { name: 'Tue', messages: 300, projects: 13 },
    { name: 'Wed', messages: 200, projects: 98 },
    { name: 'Thu', messages: 278, projects: 39 },
    { name: 'Fri', messages: 189, projects: 48 },
    { name: 'Sat', messages: 239, projects: 38 },
    { name: 'Sun', messages: 349, projects: 43 },
]

const activityData = [
    { name: '00:00', value: 30 },
    { name: '04:00', value: 10 },
    { name: '08:00', value: 80 },
    { name: '12:00', value: 120 },
    { name: '16:00', value: 150 },
    { name: '20:00', value: 90 },
    { name: '23:59', value: 40 },
]

const taskDistribution = [
    { name: 'Research', value: 400 },
    { name: 'Design', value: 300 },
    { name: 'Coding', value: 500 },
    { name: 'Testing', value: 200 },
]

const COLORS = ['#319795', '#3182ce', '#805ad5', '#48bb78']

export default function Dashboard() {
    const [user, setUser] = useState<any>(null)
    const [todos, setTodos] = useState([
        { id: 1, text: 'Complete API documentation', completed: false, priority: 'High' },
        { id: 2, text: 'Review pull requests', completed: true, priority: 'Medium' },
        { id: 3, text: 'Design new landing page', completed: false, priority: 'High' },
        { id: 4, text: 'Meeting with product team', completed: false, priority: 'Low' },
        { id: 5, text: 'Update dependency versions', completed: false, priority: 'Medium' },
    ])

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
    }, [])

    const toggleTodo = (id: number) => {
        setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
    }

    return (
        <Box p={8} h="full" w="full" flex={1} overflowY="auto" bg="gray.50/50">
            {/* Summary Section */}
            <Flex justify="space-between" align="center" mb={10} bg="white" p={6} borderRadius="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                <HStack spacing={6}>
                    <Avatar size="xl" name={user?.username} bg="teal.500" border="4px solid" borderColor="teal.50" />
                    <VStack align="start" spacing={1}>
                        <Heading size="lg">Welcome back, {user?.username}!</Heading>
                        <Text color="gray.500" fontSize="md">You have {todos.filter(t => !t.completed).length} tasks pending for today. Keep up the great work!</Text>
                        <HStack spacing={4} mt={2}>
                            <Badge colorScheme="teal" borderRadius="full" px={3} py={1}>Online</Badge>
                            <Text fontSize="sm" color="gray.400">Last login: 2 hours ago</Text>
                        </HStack>
                    </VStack>
                </HStack>
                <HStack spacing={4}>
                    <VStack align="end" spacing={0}>
                        <Text fontSize="2xl" fontWeight="900" color="teal.500">85%</Text>
                        <Text fontSize="xs" color="gray.400" fontWeight="bold">Profile Strength</Text>
                    </VStack>
                    <Divider orientation="vertical" h="40px" />
                    <VStack align="end" spacing={0}>
                        <Text fontSize="2xl" fontWeight="900" color="blue.500">12</Text>
                        <Text fontSize="xs" color="gray.400" fontWeight="bold">Active Projects</Text>
                    </VStack>
                </HStack>
            </Flex>

            {/* Stat Cards */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={10}>
                <StatCard
                    label="Total Messages"
                    number="1,284"
                    helpText="23% increase"
                    icon={MessageSquare}
                    color="teal"
                />
                <StatCard
                    label="Active Projects"
                    number="12"
                    helpText="2 new this week"
                    icon={Briefcase}
                    color="blue"
                />
                <StatCard
                    label="Team Members"
                    number="48"
                    helpText="Active now"
                    icon={Users}
                    color="purple"
                />
                <StatCard
                    label="Completed Tasks"
                    number="156"
                    helpText="Reached target"
                    icon={CheckCircle}
                    color="green"
                />
            </SimpleGrid>

            {/* Charts and Todos */}
            <SimpleGrid columns={{ base: 1, xl: 3 }} spacing={8} mb={8} w="full">
                <Box bg="white" p={6} borderRadius="2xl" shadow="sm" border="1px solid" borderColor="gray.100" gridColumn={{ xl: "span 2" }}>
                    <Flex justify="space-between" align="center" mb={6}>
                        <Text fontWeight="800" fontSize="lg">Weekly Engagement</Text>
                        <HStack>
                            <Badge variant="subtle" colorScheme="teal">Messages</Badge>
                            <Badge variant="subtle" colorScheme="blue">Projects</Badge>
                        </HStack>
                    </Flex>
                    <Box h="350px">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Legend />
                                <Bar dataKey="messages" fill="#319795" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="projects" fill="#3182ce" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Box>
                </Box>

                <Box bg="white" p={6} borderRadius="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Flex justify="space-between" align="center" mb={6}>
                        <HStack>
                            <Icon as={ListTodo} color="orange.500" />
                            <Text fontWeight="800" fontSize="lg">My Todos</Text>
                        </HStack>
                        <Button size="xs" colorScheme="teal" variant="ghost" leftIcon={<Plus size={14} />}>Add</Button>
                    </Flex>
                    <VStack align="stretch" spacing={3} maxH="350px" overflowY="auto" pr={2} sx={{
                        '&::-webkit-scrollbar': { width: '4px' },
                        '&::-webkit-scrollbar-track': { background: 'transparent' },
                        '&::-webkit-scrollbar-thumb': { background: 'gray.100', borderRadius: 'full' },
                    }}>
                        {todos.map((todo) => (
                            <HStack key={todo.id} p={3} borderRadius="xl" bg={todo.completed ? "gray.50" : "white"} border="1px solid" borderColor="gray.100" _hover={{ borderColor: "teal.200" }} transition="all 0.2s">
                                <Checkbox isChecked={todo.completed} onChange={() => toggleTodo(todo.id)} colorScheme="teal" />
                                <VStack align="start" spacing={0} flex={1}>
                                    <Text fontSize="sm" fontWeight="bold" textDecoration={todo.completed ? "line-through" : "none"} color={todo.completed ? "gray.400" : "gray.700"}>
                                        {todo.text}
                                    </Text>
                                    <HStack spacing={2}>
                                        <Badge size="xs" colorScheme={todo.priority === 'High' ? 'red' : todo.priority === 'Medium' ? 'orange' : 'gray'} fontSize="9px" variant="subtle" borderRadius="full">
                                            {todo.priority}
                                        </Badge>
                                    </HStack>
                                </VStack>
                            </HStack>
                        ))}
                    </VStack>
                    <Button mt={6} variant="outline" size="sm" w="full" colorScheme="gray" borderRadius="xl">View Calendar</Button>
                </Box>
            </SimpleGrid>

            {/* Secondary Charts */}
            <SimpleGrid columns={{ base: 1, xl: 2 }} spacing={8}>
                <Box bg="white" p={6} borderRadius="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Flex justify="space-between" align="center" mb={6}>
                        <Text fontWeight="800" fontSize="lg">Peak Activity</Text>
                        <Icon as={TrendingUp} color="blue.500" />
                    </Flex>
                    <Box h="300px">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={activityData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Line type="monotone" dataKey="value" stroke="#3182ce" strokeWidth={3} dot={{ r: 4, fill: '#3182ce' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </Box>
                </Box>

                <Box bg="white" p={6} borderRadius="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Flex justify="space-between" align="center" mb={6}>
                        <Text fontWeight="800" fontSize="lg">Task Distribution</Text>
                        <Icon as={PieChartIcon} color="purple.500" />
                    </Flex>
                    <Box h="300px">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={taskDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {taskDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </Box>
                </Box>
            </SimpleGrid>
        </Box>
    )
}

function StatCard({ label, number, helpText, icon, color }: any) {
    return (
        <Box bg="white" p={6} borderRadius="2xl" shadow="sm" border="1px solid" borderColor="gray.100" transition="all 0.2s" _hover={{ transform: 'translateY(-4px)', shadow: 'md' }}>
            <Flex align="center" mb={4}>
                <Box bg={`${color}.50`} p={3} borderRadius="xl" mr={4}>
                    <Icon as={icon} size={24} color={`${color}.500`} />
                </Box>
                <Stat>
                    <StatLabel color="gray.500" fontWeight="medium">{label}</StatLabel>
                    <StatNumber fontSize="2xl" fontWeight="800">{number}</StatNumber>
                    <StatHelpText mb={0}>
                        <StatArrow type="increase" />
                        {helpText}
                    </StatHelpText>
                </Stat>
            </Flex>
        </Box>
    )
}
