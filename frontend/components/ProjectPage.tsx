'use client'

import React, { useState } from 'react'
import {
    Box,
    Heading,
    Text,
    HStack,
    Badge,
    VStack,
    Avatar,
    Button,
    IconButton,
    Input,
    InputGroup,
    InputLeftElement,
    Flex,
    Divider,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
} from '@chakra-ui/react'
import {
    ArrowLeft,
    Zap,
    CheckCircle,
    MapPin,
    Activity,
    Info,
    Users,
    Search,
    LayoutGrid,
    List,
    Globe,
    Building2,
    FileText,
    MoreHorizontal,
    ChevronLeft,
    ChevronRight,
    Download,
    Plus
} from 'lucide-react'

// Custom Gender Icons
const MaleIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10" cy="14" r="6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="15" y1="9" x2="21" y2="3" />
    </svg>
)

const FemaleIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="9" r="6" />
        <line x1="12" y1="15" x2="12" y2="21" />
        <line x1="9" y1="18" x2="15" y2="18" />
    </svg>
)

const candidates = [
    { id: 1, name: 'Yahyo Prayogo Diningrat', gender: 'male', date: '20 Oct, 2025', source: 'Career Page', sourceIcon: Globe },
    { id: 2, name: 'Amanda Nur', gender: 'female', date: '20 Oct, 2025', source: 'Agency', sourceIcon: Building2 },
    { id: 3, name: 'Taufik Hidayat', gender: 'male', date: '19 Oct, 2025', source: 'Manually Added', sourceIcon: FileText },
    { id: 4, name: 'Wildan Athok', gender: 'male', date: '19 Oct, 2025', source: 'Career Page', sourceIcon: Globe },
    { id: 5, name: 'Lauren Sintia', gender: 'female', date: '19 Oct, 2025', source: 'Career Page', sourceIcon: Globe },
    { id: 6, name: 'Rizki Kurniawan', gender: 'male', date: '18 Oct, 2025', source: 'Agency', sourceIcon: Building2 },
    { id: 7, name: 'Aditya Irawan', gender: 'male', date: '18 Oct, 2025', source: 'Career Page', sourceIcon: Globe },
]

const projects = [
    { id: 7781, name: 'Math Teacher', status: 'Active', members: 12, location: 'Riyadh', type: 'Full Time', date: '20 Oct, 2025', color: 'purple' },
    { id: 7782, name: 'Science Coordinator', status: 'Active', members: 8, location: 'Jeddah', type: 'Full Time', date: '18 Oct, 2025', color: 'blue' },
    { id: 7783, name: 'English Tutor', status: 'Closed', members: 24, location: 'Remote', type: 'Part Time', date: '15 Oct, 2025', color: 'gray' },
    { id: 7784, name: 'Physical Education', status: 'Active', members: 5, location: 'Dammam', type: 'Full Time', date: '12 Oct, 2025', color: 'green' },
    { id: 7785, name: 'Art History', status: 'Draft', members: 0, location: 'Riyadh', type: 'Contract', date: '10 Oct, 2025', color: 'orange' },
    { id: 7786, name: 'Music Instructor', status: 'Active', members: 3, location: 'Madinah', type: 'Full Time', date: '05 Oct, 2025', color: 'pink' },
]

export default function ProjectPage() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [selectedProject, setSelectedProject] = useState<any>(null);

    if (selectedProject) {
        return <DetailView project={selectedProject} onBack={() => setSelectedProject(null)} />
    }

    return (
        <Box w="full" bg="white" minH="100vh" p={8}>
            <Flex justify="space-between" align="center" mb={10}>
                <VStack align="start" spacing={1}>
                    <Heading size="lg" fontWeight="900" bgGradient="linear(to-r, teal.500, blue.600)" bgClip="text">Recruitment Projects</Heading>
                    <Text color="gray.500" fontWeight="600" fontSize="sm">Manage your open positions and active candidate pools</Text>
                </VStack>
                <HStack spacing={4}>
                    <Flex bg="gray.100" p={1} borderRadius="xl">
                        <IconButton
                            aria-label="Grid view"
                            icon={<LayoutGrid size={18} />}
                            variant={viewMode === 'grid' ? "solid" : "ghost"}
                            bg={viewMode === 'grid' ? "white" : "transparent"}
                            shadow={viewMode === 'grid' ? "md" : "none"}
                            color={viewMode === 'grid' ? "teal.600" : "gray.400"}
                            onClick={() => setViewMode('grid')}
                            size="sm"
                            borderRadius="lg"
                        />
                        <IconButton
                            aria-label="List view"
                            icon={<List size={18} />}
                            variant={viewMode === 'list' ? "solid" : "ghost"}
                            bg={viewMode === 'list' ? "white" : "transparent"}
                            shadow={viewMode === 'list' ? "md" : "none"}
                            color={viewMode === 'list' ? "teal.600" : "gray.400"}
                            onClick={() => setViewMode('list')}
                            size="sm"
                            borderRadius="lg"
                        />
                    </Flex>
                    <Button colorScheme="teal" leftIcon={<Plus size={18} />} borderRadius="2xl" px={6} shadow="lg">New Project</Button>
                </HStack>
            </Flex>

            {viewMode === 'grid' ? (
                <Flex wrap="wrap" gap={8}>
                    {projects.map((p) => (
                        <Box
                            key={p.id}
                            w={{ base: "full", md: "calc(33.333% - 22px)" }}
                            bg="white"
                            border="1px solid"
                            borderColor="gray.100"
                            borderRadius="3xl"
                            p={7}
                            transition="all 0.3s cubic-bezier(.175,.885,.32,1.275)"
                            _hover={{ shadow: '2xl', transform: 'translateY(-6px)', borderColor: 'teal.200' }}
                            cursor="pointer"
                            onClick={() => setSelectedProject(p)}
                        >
                            <HStack justify="space-between" mb={6}>
                                <Badge colorScheme={p.color} borderRadius="full" px={3} py={1} textTransform="none" fontWeight="800" fontSize="xs">{p.status}</Badge>
                                <IconButton aria-label="options" icon={<MoreHorizontal size={20} />} variant="ghost" size="xs" color="gray.300" />
                            </HStack>
                            <Heading size="md" mb={3} fontWeight="900" color="gray.800">{p.name}</Heading>
                            <HStack spacing={4} mb={6} color="gray.400" fontSize="xs" fontWeight="700">
                                <HStack spacing={1.5}><MapPin size={14} /> <Text>{p.location}</Text></HStack>
                                <HStack spacing={1.5}><CheckCircle size={14} /> <Text>{p.type}</Text></HStack>
                            </HStack>
                            <Divider mb={6} borderColor="gray.50" />
                            <HStack justify="space-between">
                                <HStack spacing={-2.5}>
                                    {[1, 2, 3].map(i => <Avatar key={i} size="sm" border="3px solid white" name={`Member ${i}`} />)}
                                    <Flex boxSize="32px" borderRadius="full" bg="gray.100" align="center" justify="center" fontSize="11px" fontWeight="900" color="gray.500" border="3px solid white">+{p.members}</Flex>
                                </HStack>
                                <Text fontSize="xs" color="gray.400" fontWeight="700">{p.date}</Text>
                            </HStack>
                        </Box>
                    ))}
                </Flex>
            ) : (
                <Box overflowX="auto" border="1px solid" borderColor="gray.100" borderRadius="3xl" bg="white" shadow="sm">
                    <Table variant="simple">
                        <Thead bg="gray.25">
                            <Tr>
                                <Th color="gray.400" py={5}>Project Name</Th>
                                <Th color="gray.400" py={5}>Status</Th>
                                <Th color="gray.400" py={5}>Total Candidates</Th>
                                <Th color="gray.400" py={5}>Location</Th>
                                <Th color="gray.400" py={5}>Contract</Th>
                                <Th py={5}></Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {projects.map((p) => (
                                <Tr key={p.id} _hover={{ bg: 'teal.50/30' }} transition="all 0.2s" cursor="pointer" onClick={() => setSelectedProject(p)}>
                                    <Td fontWeight="800" color="gray.700" py={6}>{p.name}</Td>
                                    <Td py={6}><Badge colorScheme={p.color} borderRadius="full" px={3} py={1} textTransform="none">{p.status}</Badge></Td>
                                    <Td fontWeight="700" color="gray.600" py={6}>{p.members} candidates</Td>
                                    <Td fontSize="sm" color="gray.500" fontWeight="600" py={6}>{p.location}</Td>
                                    <Td fontSize="sm" color="gray.500" fontWeight="600" py={6}>{p.type}</Td>
                                    <Td textAlign="right" py={6}>
                                        <IconButton aria-label="more" icon={<MoreHorizontal size={18} />} variant="ghost" size="sm" color="gray.300" />
                                    </Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </Box>
            )}
        </Box>
    )
}

function DetailView({ project, onBack }: { project: any, onBack: () => void }) {
    const [activeTab, setActiveTab] = useState('candidates');
    const [subTab, setSubTab] = useState('application');

    return (
        <Box w="full" bg="white" minH="100vh">
            <Box px={8} pt={8} pb={4}>
                <HStack spacing={5} mb={4}>
                    <IconButton
                        aria-label="Back"
                        icon={<ArrowLeft size={22} />}
                        variant="ghost"
                        borderRadius="2xl"
                        size="md"
                        bg="gray.50"
                        _hover={{ bg: 'teal.50', color: 'teal.600' }}
                        onClick={onBack}
                    />
                    <Heading size="lg" fontWeight="900" color="gray.800">{project.name}</Heading>
                    <Badge bg="purple.50" color="purple.600" borderRadius="full" px={4} py={1.5} textTransform="none" fontSize="xs" fontWeight="800" display="flex" alignItems="center">
                        <Zap size={14} style={{ marginRight: '8px' }} fill="currentColor" /> {project.status}
                    </Badge>
                </HStack>

                <HStack spacing={6} color="gray.400" fontSize="xs" fontWeight="700" mt={6} mb={10}>
                    <HStack spacing={1.5}><Text color="gray.300">ID:</Text><Text color="gray.600">#{project.id}</Text></HStack>
                    <Box w="1px" h="14px" bg="gray.100" />
                    <HStack spacing={1.5}><CheckCircle size={14} /><Text color="gray.600">{project.type}</Text></HStack>
                    <Box w="1px" h="14px" bg="gray.100" />
                    <HStack spacing={1.5}><MapPin size={14} /><Text color="gray.600">{project.location}</Text></HStack>
                    <Box w="1px" h="14px" bg="gray.100" />
                    <Text color="gray.300">Added on {project.date}</Text>
                </HStack>

                <HStack spacing={10} borderBottom="1px solid" borderColor="gray.50" mb={8}>
                    <DetailTab icon={Users} label="Candidates" count={12} isActive={activeTab === 'candidates'} onClick={() => setActiveTab('candidates')} />
                    <DetailTab icon={Info} label="Information" isActive={activeTab === 'information'} onClick={() => setActiveTab('information')} />
                    <DetailTab icon={Activity} label="Activity" isActive={activeTab === 'activity'} onClick={() => setActiveTab('activity')} />
                </HStack>

                <HStack spacing={4} mb={8} justify="space-between">
                    <HStack spacing={4} flex={1}>
                        <InputGroup maxW="400px">
                            <InputLeftElement pointerEvents="none"><Search size={20} color="#CBD5E0" /></InputLeftElement>
                            <Input placeholder="Search candidates..." borderRadius="2xl" bg="gray.50" border="none" fontWeight="600" fontSize="sm" py={6} _focus={{ bg: 'white', shadow: 'md', ring: 2, ringColor: 'teal.100' }} />
                        </InputGroup>
                    </HStack>
                    <HStack bg="gray.100/50" p={1.5} borderRadius="2xl" spacing={1}>
                        {['application', 'shortlist', 'hired'].map((t) => (
                            <Button key={t} size="sm" variant={subTab === t ? 'solid' : 'ghost'} bg={subTab === t ? 'white' : 'transparent'} shadow={subTab === t ? 'md' : 'none'} borderRadius="xl" onClick={() => setSubTab(t)} color={subTab === t ? 'teal.700' : 'gray.500'} fontWeight="800" textTransform="capitalize" px={6} py={5}>
                                {t} {t === 'application' && <Badge ml={2} colorScheme="orange" borderRadius="lg">8</Badge>}
                            </Button>
                        ))}
                    </HStack>
                </HStack>

                <Box overflowX="auto" border="1px solid" borderColor="gray.50" borderRadius="3xl">
                    <Table variant="simple" size="md">
                        <Thead bg="gray.25">
                            <Tr>
                                <Th w="50px" py={5}>#</Th>
                                <Th color="gray.400" py={5}>Candidate Name</Th>
                                <Th color="gray.400" py={5}>Applied Date</Th>
                                <Th color="gray.400" py={5}>Source Feed</Th>
                                <Th w="50px" py={5}></Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {candidates.map((c, i) => (
                                <Tr key={c.id} _hover={{ bg: 'teal.50/20' }} transition="all 0.2s">
                                    <Td py={5} fontWeight="700" color="gray.300">{i + 1}</Td>
                                    <Td py={5}>
                                        <HStack spacing={4}>
                                            <Avatar size="sm" name={c.name} borderRadius="xl" />
                                            <VStack align="start" spacing={0}><Text fontWeight="800" color="gray.700">{c.name}</Text><HStack spacing={2}>{c.gender === 'male' ? <MaleIcon /> : <FemaleIcon />}<Text fontSize="10px" color="gray.400" fontWeight="700" textTransform="uppercase">{c.gender}</Text></HStack></VStack>
                                        </HStack>
                                    </Td>
                                    <Td py={5} fontWeight="700" color="gray.600">{c.date}</Td>
                                    <Td py={5}><HStack spacing={2.5} color="gray.600" bg="gray.50" px={3} py={1.5} borderRadius="xl" display="inline-flex"><c.sourceIcon size={14} color="#718096" /><Text fontWeight="800" fontSize="xs">{c.source}</Text></HStack></Td>
                                    <Td py={5} textAlign="right"><IconButton aria-label="more" icon={<MoreHorizontal size={20} />} variant="ghost" size="sm" color="gray.300" /></Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </Box>

                <Flex align="center" justify="space-between" mt={10} pb={12}>
                    <Text fontSize="sm" color="gray.400" fontWeight="700">Showing <Text as="span" color="gray.700">7</Text> of <Text as="span" color="gray.700">12</Text> candidates</Text>
                    <HStack spacing={2}>
                        <IconButton aria-label="prev" icon={<ChevronLeft size={20} />} variant="outline" borderRadius="xl" size="sm" />
                        <Button colorScheme="teal" size="sm" borderRadius="xl">1</Button>
                        <Button variant="ghost" size="sm" borderRadius="xl" color="gray.400">2</Button>
                        <IconButton aria-label="next" icon={<ChevronRight size={20} />} variant="outline" borderRadius="xl" size="sm" />
                    </HStack>
                    <Button leftIcon={<Download size={18} />} variant="outline" shadow="sm" borderRadius="2xl" color="gray.600" fontWeight="800" px={6}>Export Pool</Button>
                </Flex>
            </Box>
        </Box>
    )
}

function DetailTab({ icon: Icon, label, count, isActive, onClick }: any) {
    return (
        <VStack spacing={4} cursor="pointer" onClick={onClick} position="relative" align="start">
            <HStack spacing={3} px={1} color={isActive ? "teal.600" : "gray.400"}>
                <Icon size={20} />
                <Text fontWeight="900" fontSize="sm">{label}</Text>
                {count !== undefined && <Badge borderRadius="full" px={2} bg={isActive ? "teal.50" : "gray.100"} color={isActive ? "teal.600" : "gray.400"}>{count}</Badge>}
            </HStack>
            {isActive && <Box w="full" h="3px" bg="teal.500" borderRadius="full" position="absolute" bottom="-1px" />}
        </VStack>
    )
}
