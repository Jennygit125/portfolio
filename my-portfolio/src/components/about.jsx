import { Briefcase, Code, Download, ShieldCogIcon, User } from "lucide-react"
import { TiltCard } from "./TiltCard"

const features = [
    {
        icon: Code,
        title: "Web Development",
        description:
            "I have a demonstrated track record of resolving designing and developing user interfaces for high-traffic web applications.",
    },
    {
        icon: User,
        title: "UI/UX Design",
        description: "Designing intuitive user interfaces and seamless user experiences.",
    },
    {
        icon: Briefcase,
        title: "Project Management",
        description: "Leading projects from conception with agile methodologies",
    },
    {
        icon: ShieldCogIcon,
        title: "Cybersecurity",
        description: "Keeping your electronic records and finances safe and compliant",
    },
]

export const AboutSection = () => {
    return (
        <section id="about" className="py-24 px-4 relative">
            <div className="container mx-auto max-w-5xl">
                <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
                    About <span className="text-primary">Me</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 ">
                    <div className="space-y-6 text-left">
                        <h3 className="text-2xl font-semibold ">
                            Passionate Developer/engineer and cyberSecurity enthusiast
                        </h3>

                        <span className="text-justify">
                            <p className="text-muted-foreground items-center">
                                I specialize in creating fast and responsive web applications designing
                                secure web apps from frontend to the backend using modern technologies.
                                <br /> <br />
                            </p>
                            <p className="text-muted-foreground">
                                I'm also a problem solver that loves a challenge be it fixing bug's or
                                learning new techniques and technologies. I am passionate about continuous
                                improvement and strive for excellence in everything I do. I am always
                                looking for ways to learn and grow, both personally and professionally.
                                <br />
                                <br />

                                <span className="text-primary">
                                    Surname: BAKRE <br />
                                    First Name: Eniola <br />
                                    Occupation: Developer <br />
                                    Email: thrill.codex@gmail.com
                                </span>
                            </p>
                        </span>
                        <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center">
                            <a href="#contact" className="starry-button">
                                Get In Touch
                            </a>

                            <a
                                href="/Eniola_Bakre_Software_Developer_CV.pdf"
                                download="Eniola_Bakre_Software_Developer_CV.pdf"
                                className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-full border border-primary text-primary hover:bg-primary/10 transition-colors duration-300"
                                aria-label="Download Bakre Eniola's CV (PDF)"
                            >
                                <Download className="h-4 w-4" aria-hidden="true" />
                                Download CV
                            </a>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {features.map(({ icon: Icon, title, description }) => (
                            <TiltCard key={title} maxTilt={6} lift={6} className="h-full">
                                <div className="gradient-border p-6 h-full">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 rounded-full bg-primary/10">
                                            <Icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <div className="text-left">
                                            <h4 className="font-semibold text-lg">{title}</h4>
                                            <p className="text-muted-foreground">{description}</p>
                                        </div>
                                    </div>
                                </div>
                            </TiltCard>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}