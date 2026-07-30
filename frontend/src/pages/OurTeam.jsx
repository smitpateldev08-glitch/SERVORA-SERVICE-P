import React from 'react';
import TeamCard from '../components/TeamCard';

const teamData = [
  { 
    name: " Nidhi sharma", 
    role: "Founder & CEO", 
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop" 
  },
  { 
    name: "Priya Verma", 
    role: "Operations Head", 
    img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=400&auto=format&fit=crop" 
  },
  { 
    name: "Amit Singh", 
    role: "Lead Developer", 
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop" 
  },
];

export default function OurTeam() {
  return (
    <section className="py-20 bg-gray-950 px-6">
      <div className="max-w-5xl mx-auto text-center">
        {/* Header Section */}
        <h2 className="text-4xl font-extrabold text-white mb-6">Our Expert Team</h2>
        <p className="text-gray-400 text-lg mb-12 max-w-2xl mx-auto">
          Meet the dedicated experts behind SERVORA. We are committed to connecting you 
          with the best local home services with trust and reliability.
        </p>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {teamData.map((member, index) => (
            <TeamCard 
              key={index}
              name={member.name} 
              role={member.role} 
              img={member.img} 
            />
          ))}
        </div>
      </div>
    </section>
  );
}