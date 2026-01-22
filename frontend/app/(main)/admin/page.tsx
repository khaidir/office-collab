'use client'

import React from 'react'
import {
    Box,
    Heading,
    Text,
    SimpleGrid,
    VStack,
    HStack,
    Icon,
    Button,
    Flex,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    StatArrow,
    Progress,
    Badge,
} from '@chakra-ui/react'
import { Shield, Settings, Users, Server, HardDrive, Cpu, Activity, Lock } from 'lucide-react'

export default function AdminPage() {
    return (
        <Box p={8} h="full" w="full" bg="gray.50/30" overflowY="auto">
            <Flex justify="space-between" align="center" mb={10}>
                <VStack align="start" spacing={1}>
                    <Heading size="lg" fontWeight="900" bgGradient="linear(to-r, red.500, purple.600)" bgClip="text">Admin Panel</Heading>
                    <Text color="gray.500" fontWeight="600" fontSize="sm">System health, user management and platform settings</Text>
                </VStack>
                <HStack spacing={4}>
                    <Button leftIcon={<Settings size={18} />} variant="outline" bg="white" borderRadius="2xl">System Logs</Button>
                    <Button colorScheme="purple" leftIcon={<Shield size={18} />} borderRadius="2xl" px={6} shadow="lg">Access Control</Button>
                </HStack>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={8} mb={10}>
                <AdminStat icon={Users} label="Total Users" value="1,248" change={12} color="blue" />
                <AdminStat icon={Server} label="Server Uptime" value="99.9%" change={0.1} color="green" />
                <AdminStat icon={Activity} label="Active Sessions" value="256" change={-5} color="orange" />
                <AdminStat icon={Lock} label="Security Events" value="0" change={0} color="red" />
            </SimpleGrid>

            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>
                <Box bg="white" p={8} borderRadius="3xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Heading size="md" mb={6} fontWeight="800">Resource Usage</Heading>
                    <VStack spacing={8} align="stretch">
                        <Box>
                            <Flex justify="space-between" mb={2}>
                                <HStack><Icon as={Cpu} color="blue.500" /><Text fontWeight="700" fontSize="sm">CPU Usage</Text></HStack>
                                <Text fontWeight="800" fontSize="sm" color="blue.600">42%</Text>
                            </Flex>
                            <Progress value={42} colorScheme="blue" borderRadius="full" size="sm" />
                        </Box>
                        <Box>
                            <Flex justify="space-between" mb={2}>
                                <HStack><Icon as={HardDrive} color="purple.500" /><Text fontWeight="700" fontSize="sm">Memory Usage</Text></HStack>
                                <Text fontWeight="800" fontSize="sm" color="purple.600">68%</Text>
                            </Flex>
                            <Progress value={68} colorScheme="purple" borderRadius="full" size="sm" />
                        </Box>
                        <Box>
                            <Flex justify="space-between" mb={2}>
                                <HStack><Icon as={Activity} color="green.500" /><Text fontWeight="700" fontSize="sm">Network Load</Text></HStack>
                                <Text fontWeight="800" fontSize="sm" color="green.600">15%</Text>
                            </Flex>
                            <Progress value={15} colorScheme="green" borderRadius="full" size="sm" />
                        </Box>
                    </VStack>
                </Box>

                <Box bg="white" p={8} borderRadius="3xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Heading size="md" mb={6} fontWeight="800">Recent Admin Activity</Heading>
                    <VStack spacing={4} align="stretch">
                        <ActivityItem action="User password reset" user="Admin #1" time="15m ago" status="success" />
                        <ActivityItem action="System update installed" user="Auto System" time="1h ago" status="success" />
                        <ActivityItem action="New admin added" user="Superuser" time="3h ago" status="warning" />
                        <ActivityItem action="Database backup created" user="Cron Job" time="6h ago" status="success" />
                    </VStack>
                </Box>
            </SimpleGrid>
        </Box>
    )
}

function AdminStat({ icon: Icon, label, value, change, color }: any) {
    return (
        <Box bg="white" p={6} borderRadius="3xl" shadow="sm" border="1px solid" borderColor="gray.100">
            <HStack spacing={4} mb={4}>
                <Box bg={`${color}.50`} p={3} borderRadius="2xl">
                    <Icon size={24} color={`var(--chakra-colors-${color}-500)`} />
                </Box>
                <Stat>
                    <StatLabel color="gray.500" fontWeight="bold">{label}</StatLabel>
                    <StatNumber fontSize="2xl" fontWeight="900">{value}</StatNumber>
                    <StatHelpText mb={0}>
                        {change !== 0 && <StatArrow type={change > 0 ? 'increase' : 'decrease'} />}
                        {change === 0 ? 'Stable' : `${Math.abs(change)}%`}
                    </StatHelpText>
                </Stat>
            </HStack>
        </Box>
    )
}

function ActivityItem({ action, user, time, status }: any) {
    return (
        <Flex justify="space-between" align="center" bg="gray.50/50" p={4} borderRadius="2xl">
            <VStack align="start" spacing={0}>
                <Text fontWeight="800" fontSize="sm" color="gray.700">{action}</Text>
                <Text fontSize="xs" color="gray.400" fontWeight="700">by {user}</Text>
            </VStack>
            <VStack align="end" spacing={1}>
                <Text fontSize="xs" color="gray.400" fontWeight="700">{time}</Text>
                <Badge colorScheme={status === 'success' ? 'green' : 'orange'} variant="subtle" borderRadius="full" fontSize="10px" px={2}>
                    {status}
                </Badge>
            </VStack>
        </Flex>
    )
}
