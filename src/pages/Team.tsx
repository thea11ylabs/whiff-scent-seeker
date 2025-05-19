import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";

const teamMembers = [
  {
    name: "CEO",
    fullName: "[CEO Name]",
    image: "/ceo-headshot.jpg", // Save the provided image as public/ceo-headshot.jpg
    title: "Chief Executive Officer",
    bio: "Visionary founder and fragrance enthusiast, leading Whiff to revolutionize scent discovery.",
  },
  {
    name: "CTO",
    fullName: "Munachi Ernest-Eze",
    image: "/cto-placeholder.jpg", // Placeholder, update when available
    title: "Chief Technology Officer",
    bio: "Tech innovator driving Whiff's smart recommendation engine and seamless user experience.",
  },
  {
    name: "CMO",
    fullName: "[CMO Name]",
    image: "/cmo-placeholder.jpg", // Placeholder, update when available
    title: "Chief Marketing Officer",
    bio: "Brand storyteller and growth strategist, making fragrance discovery fun and accessible.",
  },
];

const Team = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <section className="container mx-auto px-4">
          <motion.h1
            className="text-4xl md:text-6xl font-bold mb-8 text-center tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            Meet the Whiff Team
          </motion.h1>
          <motion.p
            className="text-xl md:text-2xl text-neutral-700 dark:text-neutral-300 max-w-2xl mx-auto text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            The passionate minds behind Whiff, blending technology, creativity,
            and deep fragrance expertise.
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto mb-20">
            {teamMembers.map((member, i) => (
              <motion.div
                key={member.name}
                className="bg-white dark:bg-neutral-900 rounded-2xl shadow-lg border border-neutral-200 dark:border-neutral-800 p-8 flex flex-col items-center text-center hover:shadow-xl transition group"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-whiff-lime mb-6 shadow-md bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                  <img
                    src={member.image}
                    alt={member.fullName}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="text-2xl font-bold mb-2 text-black dark:text-white">
                  {member.fullName}
                </h3>
                <p className="text-whiff-magenta font-semibold mb-2">
                  {member.title}
                </p>
                <p className="text-neutral-700 dark:text-neutral-300 text-base">
                  {member.bio}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.section
            className="max-w-3xl mx-auto text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-black dark:text-white">
              Investors & Advisors
            </h2>
            <p className="text-lg md:text-xl text-neutral-700 dark:text-neutral-300 mb-6">
              We are backed by a select group of investors and advisors with
              deep roots in the fragrance, technology, and retail industries.
              Their expertise and networks help us shape the future of scent
              discovery and ensure Whiff delivers real value to users
              everywhere.
            </p>
            <div className="flex justify-center gap-4 mt-6">
              <span className="inline-block px-4 py-2 rounded-full bg-whiff-lime/20 text-whiff-magenta border border-whiff-lime/30 text-sm font-medium">
                Industry Experts
              </span>
              <span className="inline-block px-4 py-2 rounded-full bg-whiff-magenta/10 text-whiff-magenta border border-whiff-magenta/30 text-sm font-medium">
                Global Network
              </span>
            </div>
          </motion.section>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Team;
