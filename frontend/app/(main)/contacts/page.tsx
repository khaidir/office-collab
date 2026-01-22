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
    Badge,
    Input,
    InputGroup,
    InputLeftElement,
    Button,
    Flex,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    IconButton,
} from '@chakra-ui/react'
import { Search, MoreVertical, Phone, Mail, MessageSquare, UserPlus, Filter } from 'lucide-react'

const contacts = [
    { id: 1, name: 'Alex Johnson', role: 'Project Manager', email: 'alex@example.com', status: 'Online', phone: '+1 234 567 890' },
    { id: 2, name: 'Sarah Williams', role: 'UI Designer', email: 'sarah@example.com', status: 'In Meeting', phone: '+1 234 567 891' },
    { id: 3, name: 'Michael Chen', role: 'Full Stack Developer', email: 'michael@example.com', status: 'Offline', phone: '+1 234 567 892' },
    { id: 4, name: 'Emily Davis', role: 'UX Researcher', email: 'emily@example.com', status: 'Online', phone: '+1 234 567 893' },
    { id: 5, name: 'David Miller', role: 'Backend Engineer', email: 'david@example.com', status: 'Online', phone: '+1 234 567 894' },
    { id: 6, name: 'Jessica Taylor', role: 'Marketing Lead', email: 'jessica@example.com', status: 'Away', phone: '+1 234 567 895' },
]

export default function ContactsPage() {
    return (
        <Box p={8} h="full" w="full" bg="gray.50/30" overflowY="auto">
            <Flex justify="space-between" align="center" mb={10}>
                <VStack align="start" spacing={1}>
                    <Heading size="lg" fontWeight="900" bgGradient="linear(to-r, teal.500, blue.600)" bgClip="text">Team Contacts</Heading>
                    <Text color="gray.500" fontWeight="600" fontSize="sm">Manage and connect with your team members</Text>
                </VStack>
                <HStack spacing={4}>
                    <Button leftIcon={<Filter size={18} />} variant="outline" bg="white" borderRadius="2xl">Filter</Button>
                    <Button colorScheme="teal" leftIcon={<UserPlus size={18} />} borderRadius="2xl" px={6} shadow="lg">Add Contact</Button>
                </HStack>
            </Flex>

            <InputGroup mb={8} maxW="600px">
                <InputLeftElement pointerEvents="none" h="full" ml={2}>
                    <Search size={20} color="#CBD5E0" />
                </InputLeftElement>
                <Input
                    placeholder="Search by name, role or email..."
                    borderRadius="2xl"
                    bg="white"
                    border="1px solid"
                    borderColor="gray.200"
                    size="lg"
                    fontSize="md"
                    _focus={{ borderColor: 'teal.400', shadow: 'xl' }}
                />
            </InputGroup>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8}>
                {contacts.map((contact) => (
                    <Box
                        key={contact.id}
                        bg="white"
                        p={6}
                        borderRadius="3xl"
                        shadow="sm"
                        border="1px solid"
                        borderColor="gray.100"
                        transition="all 0.3s"
                        _hover={{ shadow: 'xl', transform: 'translateY(-4px)', borderColor: 'teal.100' }}
                    >
                        <Flex justify="space-between" align="start" mb={4}>
                            <HStack spacing={4}>
                                <Avatar size="lg" name={contact.name} borderRadius="2xl" />
                                <VStack align="start" spacing={0}>
                                    <Text fontWeight="800" fontSize="lg" color="gray.800">{contact.name}</Text>
                                    <Text fontSize="sm" color="gray.500" fontWeight="600">{contact.role}</Text>
                                </VStack>
                            </HStack>
                            <Menu>
                                <MenuButton as={IconButton} icon={<MoreVertical size={18} />} variant="ghost" size="sm" borderRadius="xl" />
                                <MenuList borderRadius="xl" shadow="xl" border="none" p={2}>
                                    <MenuItem borderRadius="lg" icon={<MessageSquare size={16} />}>Send Message</MenuItem>
                                    <MenuItem borderRadius="lg" icon={<Phone size={16} />}>Call</MenuItem>
                                    <MenuItem borderRadius="lg" icon={<Mail size={16} />}>Email</MenuItem>
                                </MenuList>
                            </Menu>
                        </Flex>

                        <HStack spacing={3} mb={6}>
                            <Badge
                                colorScheme={contact.status === 'Online' ? 'green' : contact.status === 'In Meeting' ? 'orange' : 'gray'}
                                borderRadius="full"
                                px={3}
                                py={0.5}
                                fontSize="10px"
                                textTransform="none"
                                fontWeight="800"
                            >
                                {contact.status}
                            </Badge>
                            <Text fontSize="xs" color="gray.400" fontWeight="700">Last seen 2h ago</Text>
                        </HStack>

                        <VStack align="stretch" spacing={2} mb={6}>
                            <HStack color="gray.600" fontSize="sm" fontWeight="600">
                                <Mail size={14} />
                                <Text>{contact.email}</Text>
                            </HStack>
                            <HStack color="gray.600" fontSize="sm" fontWeight="600">
                                <Phone size={14} />
                                <Text>{contact.phone}</Text>
                            </HStack>
                        </VStack>

                        <HStack spacing={2}>
                            <Button size="sm" flex={1} variant="solid" colorScheme="teal" borderRadius="xl" leftIcon={<MessageSquare size={16} />}>Chat</Button>
                            <Button size="sm" variant="outline" colorScheme="gray" borderRadius="xl">Profile</Button>
                        </HStack>
                    </Box>
                ))}
            </SimpleGrid>
        </Box>
    )
}
