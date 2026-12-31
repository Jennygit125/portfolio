import{ArrowDown} from "lucide-react"
import { Suspense, lazy } from "react"

const Hero3D = lazy(() => import("./Hero3D").then((mod) => ({ default: mod.Hero3D })))

export const HeroSection = () => {
    return <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center px-4">
        <div className="container max-w-4xl mx-auto z-10">
            <div className="grid grid-cols-1 items-center gap-10 text-center md:grid-cols-[1.1fr_0.9fr] md:gap-6 md:text-left">
                <div className="space-y-6">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                        <span className="opacity-0 animate-fade-in">Hi, I'm </span>
                        <span className="text-primary opacity-0 animate-fade-in delay-1">Bakre </span>
                        <span className="text-gradient ml-2 opacity-0 animate-fade-in delay-2">Eniola
                        </span>
                    </h1>
                    <p className= "text-lg md:text-xl text-muted-foreground max-w-2xl md:mx-0 mx-auto opacity-0 animate-fade-in delay-3"> Also known as "thrill" i am a goal driven developer who loves creating stellar experiences and faster applications, I'm also a problem solver the type of guy that loves a challenge be it fixing bug's or learning new techniques and technologies.</p>
                    <div className="opacity-0 animate-fade-in delay-4">
                        <a className="starry-button" href="#projects">
                        View my work
                        </a>
                    </div>
                </div>

                <div className="relative w-full opacity-0 animate-fade-in delay-2">
                    <Suspense fallback={<div className="hero-3d relative mx-auto aspect-square w-full max-w-108" aria-hidden="true" />}>
                        <Hero3D/>
                    </Suspense>
                </div>
            </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce">
        <span className="text-sm text-muted-foreground mb-2">Scroll</span>
        <a href="#about">
        <ArrowDown className="h-5 w-5 text-primary"/>
        </a>
        </div>
    </section>;
}
