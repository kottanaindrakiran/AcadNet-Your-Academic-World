export interface User {
  id: string;
  name: string;
  avatar: string;
  campus: string;
  branch: string;
  batchYear: number;
  type: "student" | "alumni";
  verified: boolean;
  company?: string;
  role?: string;
  followers: number;
  following: number;
  posts: number;
  projects: number;
  bio: string;
  skills: string[];
  online?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  content: string;
  image?: string;
  type: "Event" | "Academic" | "Achievement" | "Discussion";
  likes: number;
  comments: number;
  timeAgo: string;
  liked?: boolean;
  bookmarked?: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  userId: string;
  downloads: number;
  likes: number;
  comments: number;
  thumbnail?: string;
  liked?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  time: string;
  isGroup?: boolean;
  groupName?: string;
}

export interface Notification {
  id: string;
  type: "like" | "follow" | "verification" | "comment" | "project";
  userId: string;
  text: string;
  timeAgo: string;
  read: boolean;
}

const avatarGradients = [
  "linear-gradient(135deg, hsl(207,62%,47%), hsl(213,62%,27%))",
  "linear-gradient(135deg, hsl(145,63%,42%), hsl(170,62%,40%))",
  "linear-gradient(135deg, hsl(37,90%,51%), hsl(25,90%,50%))",
  "linear-gradient(135deg, hsl(280,62%,47%), hsl(260,62%,40%))",
  "linear-gradient(135deg, hsl(6,78%,57%), hsl(340,70%,50%))",
];

export const users: User[] = [
  { id: "u1", name: "Rahul Sharma", avatar: avatarGradients[0], campus: "SRM KTR", branch: "CSE", batchYear: 2022, type: "student", verified: true, followers: 245, following: 120, posts: 12, projects: 5, bio: "CSE student passionate about web dev and open source. Building cool stuff at SRM.", skills: ["React", "Node.js", "Python", "TypeScript"], online: true },
  { id: "u2", name: "Priya Reddy", avatar: avatarGradients[1], campus: "VIT Vellore", branch: "ECE", batchYear: 2023, type: "student", verified: true, followers: 189, following: 95, posts: 8, projects: 3, bio: "ECE @ VIT | AI/ML enthusiast | Building the future with code.", skills: ["Python", "OpenCV", "TensorFlow", "C++"], online: true },
  { id: "u3", name: "Arjun Mehta", avatar: avatarGradients[2], campus: "Anna University", branch: "AIML", batchYear: 2020, type: "alumni", verified: true, company: "TCS", role: "ML Engineer", followers: 512, following: 200, posts: 20, projects: 8, bio: "ML Engineer at TCS | Anna University AIML '20 | Mentor & open source contributor.", skills: ["Machine Learning", "Python", "AWS", "Docker"], online: false },
  { id: "u4", name: "Sneha Patel", avatar: avatarGradients[3], campus: "SRM Ramapuram", branch: "IT", batchYear: 2024, type: "student", verified: true, followers: 90, following: 60, posts: 4, projects: 1, bio: "IT student at SRM Ramapuram. Learning full-stack dev. First internship at TCS Digital!", skills: ["JavaScript", "React", "SQL"], online: false },
  { id: "u5", name: "Karthik Rajan", avatar: avatarGradients[4], campus: "PSG Tech", branch: "MECH", batchYear: 2021, type: "alumni", verified: true, company: "L&T", role: "Project Engineer", followers: 320, following: 150, posts: 0, projects: 0, bio: "Project Engineer at L&T | PSG Tech MECH '21 | IoT & automation enthusiast.", skills: ["IoT", "Arduino", "Python", "MATLAB"], online: true },
];

export const posts: Post[] = [
  { id: "p1", userId: "u1", content: "Placement drive happening at SRM KTR this Friday! Amazon, Wipro, Infosys confirmed 🎉", type: "Event", likes: 50, comments: 12, timeAgo: "2h ago" },
  { id: "p2", userId: "u2", content: "Just finished building an AI attendance system using OpenCV and Python. Uploading to projects soon!", type: "Academic", likes: 38, comments: 9, timeAgo: "5h ago" },
  { id: "p3", userId: "u4", content: "Got my first internship offer at TCS Digital! Hard work pays off 🙌", type: "Achievement", likes: 124, comments: 45, timeAgo: "1d ago" },
  { id: "p4", userId: "u3", content: "AI/ML Workshop this Saturday at Anna University — free registration open", type: "Event", likes: 67, comments: 20, timeAgo: "3h ago" },
];

export const projects: Project[] = [
  { id: "pr1", title: "AI Attendance System", description: "An intelligent attendance tracking system using OpenCV face recognition. Automatically marks attendance from classroom camera feed with 98% accuracy.", category: "AI/ML", tags: ["Python", "OpenCV", "Machine Learning"], userId: "u2", downloads: 234, likes: 89, comments: 15 },
  { id: "pr2", title: "Campus Events App", description: "A React Native mobile app for discovering and managing campus events. Features real-time notifications, RSVP, and event calendar integration.", category: "Mobile", tags: ["React Native", "Firebase", "Node.js"], userId: "u1", downloads: 156, likes: 64, comments: 8 },
  { id: "pr3", title: "Smart Library System", description: "IoT-based library management system using RFID for automatic book tracking, availability monitoring, and late return notifications.", category: "IoT", tags: ["Arduino", "NodeJS", "RFID"], userId: "u3", downloads: 312, likes: 112, comments: 22 },
  { id: "pr4", title: "Placement Predictor", description: "ML model that predicts placement probability based on academic performance, skills, and extracurricular activities with 85% accuracy.", category: "AI/ML", tags: ["Python", "Scikit-learn", "Flask"], userId: "u5", downloads: 198, likes: 77, comments: 11 },
];

export const messages: Message[] = [
  { id: "m1", senderId: "u1", receiverId: "u2", content: "Hey did you submit the project?", time: "10:30 AM" },
  { id: "m2", senderId: "u2", receiverId: "u1", content: "Yes! Just uploaded it. Check it out on the repo 😊", time: "10:32 AM" },
  { id: "m3", senderId: "u3", receiverId: "u1", content: "Check out my new project on the repo!", time: "9:15 AM" },
  { id: "m4", senderId: "u1", receiverId: "u3", content: "Looks amazing! Great work on the RFID integration.", time: "9:20 AM" },
  { id: "m5", senderId: "u1", receiverId: "group1", content: "Anyone attending the hackathon?", time: "Yesterday", isGroup: true, groupName: "CSE 2022 Batch" },
];

export const notifications: Notification[] = [
  { id: "n1", type: "like", userId: "u1", text: "Rahul Sharma liked your post", timeAgo: "5 min ago", read: false },
  { id: "n2", type: "follow", userId: "u2", text: "Priya Reddy started following you", timeAgo: "20 min ago", read: false },
  { id: "n3", type: "verification", userId: "", text: "Your document has been verified ✅", timeAgo: "1 hour ago", read: false },
  { id: "n4", type: "comment", userId: "u3", text: "Arjun Mehta commented on your project", timeAgo: "2 hours ago", read: true },
  { id: "n5", type: "project", userId: "", text: "New project uploaded in your branch", timeAgo: "3 hours ago", read: true },
];

export const getUserById = (id: string) => users.find(u => u.id === id);

export const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

export const branches = ["CSE", "ECE", "IT", "MBA", "MCA", "AIML", "CSD", "MECH", "CIVIL", "EEE", "AIDS", "CYBER SECURITY"];

export const projectCategories = ["All", "AI/ML", "Web Dev", "Mobile", "IoT", "Data Science", "Cyber Security"];
