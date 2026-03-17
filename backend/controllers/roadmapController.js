const generateRoadmap = async (req, res) => {
  try {
    const { skillName } = req.params;
    const lowerSkill = skillName.toLowerCase();
    
    // Very simple static roadmap generator for demo purposes
    let roadmap = [];
    if (lowerSkill.includes('web')) {
      roadmap = ['HTML Fundamentals', 'CSS Styling & Layouts', 'JavaScript Basics', 'React/Vue Framework', 'Node.js Backend', 'Database (SQL/MongoDB)'];
    } else if (lowerSkill.includes('python')) {
       roadmap = ['Python Basics (Variables, Loops)', 'Data Structures (Lists, Dictionaries)', 'Functions & Modules', 'OOP in Python', 'File Handling & APIs', 'Web Scraping / Data Science Basics'];
    } else if (lowerSkill.includes('guitar')) {
       roadmap = ['Guitar Anatomy & Posture', 'Basic Open Chords (C, G, D, Em)', 'Strumming Patterns', 'Fingerpicking Basics', 'Barre Chords', 'Reading Tabs & Sheet Music'];
    } else {
       roadmap = [`Introduction to ${skillName}`, 'Basic Concepts', 'Intermediate Techniques', 'Advanced Mastery', 'Real-world Projects'];
    }

    res.json({ skill: skillName, roadmap });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error generating roadmap' });
  }
};

module.exports = {
  generateRoadmap
};
