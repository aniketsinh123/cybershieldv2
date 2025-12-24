"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Sun, Moon, ArrowLeft, Phone } from "lucide-react"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"

export default function AboutPage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark")

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const teamMembers = [
    {
      name: "Heet Patel",
      role: "Sales Manager/Developer",
      image: "/images/heet-patel.png",
      bgColor: "bg-purple-100 dark:bg-purple-950/30",
      contact: "+91 9484577976",
    },
    {
      name: "Shiv Patel",
      role: "Web Developer",
      image: "/images/image.png",
      bgColor: "bg-cyan-100 dark:bg-cyan-950/30",
    },
    {
      name: "Aniketsinh Udavat",
      role: "Cybersecurity & AI Specialist",
      image: "/images/aniket-udavat.jpeg",
      bgColor: "bg-pink-100 dark:bg-pink-950/30",
      contact: "+91 9499735579",
    },
    {
      name: "Mangeshkumar deshmukh",
      role: "Soc Analyst",
      image: "/images/mangesh-deshmukh.jpeg",
      bgColor: "bg-green-100 dark:bg-green-950/30",
      contact: "+91 9427260818",
    },
    {
      name: "Dev Patel",
      role: "Software Developer",
      image: "/images/dev-patel.png",
      bgColor: "bg-blue-100 dark:bg-blue-950/30",
      contact: "+91 9081070503",
    },
  ]

  return (
    <div
      className={`min-h-screen ${
        theme === "dark" ? "bg-terminal-bg text-terminal-text" : "bg-gray-50 text-gray-900"
      } font-sans relative overflow-hidden transition-colors duration-300`}
    >
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-danger/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        {/* Header with Theme Toggle */}
        <div className="flex items-center justify-between mb-12">
          <Link href="/">
            <Button variant="outline" className="border-cyber-accent/50 hover:bg-cyber-accent/10 bg-transparent">
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Home
            </Button>
          </Link>
          <Button
            onClick={toggleTheme}
            variant="outline"
            size="icon"
            className="border-cyber-accent/50 hover:bg-cyber-accent/10 bg-transparent"
          >
            {theme === "dark" ? <Sun className="h-5 w-5 text-cyber-accent" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>

        {/* About Section */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold font-mono tracking-wider text-cyber-accent mb-6">ABOUT US</h1>
          <p className="text-xl text-muted-foreground font-mono max-w-3xl mx-auto">
            Meet the team behind the advanced threat detection system
          </p>
        </div>

        {/* Team Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {teamMembers.map((member, index) => (
            <Card
              key={index}
              className="overflow-hidden border-2 border-border/50 bg-card/50 backdrop-blur hover:border-cyber-accent/50 transition-all duration-300"
            >
              <div className={`aspect-[3/4] ${member.bgColor} overflow-hidden`}>
                <Image
                  src={member.image || "/placeholder.svg"}
                  alt={member.name}
                  width={400}
                  height={533}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold mb-2 font-mono">{member.name}</h3>
                <p className="text-muted-foreground text-sm font-mono">{member.role}</p>
                {member.contact && (
                  <div className="mt-3 flex items-center justify-center gap-2 text-cyber-accent">
                    <Phone className="h-4 w-4" />
                    <a href={`tel:${member.contact}`} className="text-sm font-mono hover:underline">
                      {member.contact}
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Mission Statement */}
        <div className="mt-16 max-w-4xl mx-auto">
          <Card className="border-2 border-cyber-accent/30 bg-card/50 backdrop-blur">
            <CardContent className="p-8">
              <h2 className="text-3xl font-bold font-mono text-cyber-accent mb-4">Our Mission</h2>
              <p className="text-lg text-muted-foreground font-mono leading-relaxed">
                We are dedicated to protecting individuals and organizations from cyber threats through advanced
                detection systems, real-time analysis, and comprehensive security solutions. Our team combines expertise
                in cybersecurity, AI, web development, and security operations to deliver cutting-edge protection
                against phishing attacks and digital threats.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
