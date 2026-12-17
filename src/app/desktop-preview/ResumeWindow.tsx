
import Image from 'next/image';
import { siteContactLinks } from '@/components/siteConfig';

// Portfolio résumé copy, retained from the existing résumé page.
export default function ResumeWindow({ onContact }: { onContact: () => void }) {
  return <article className="resume-paper">

        <header>
          {/* Left-aligned text container */}
          <div>
            <h2>
              Porter Iverson
            </h2>
            <p>
              Business Analyst | Web Developer | Innovator
            </p>
            <div>
              <button
                onClick={onContact}
              >
                Contact Me
              </button>
              <a
                href="/Porter_Iverson_Resume_2025.pdf"
                download="Porter_Iverson_Resume_2025.pdf"
              >
                Download PDF
              </a>
            </div>
            <a href={siteContactLinks.resume} target="_blank" rel="noopener noreferrer">Open PDF ↗</a>
          </div>

          {/* Right-aligned image container */}
          <div>
            <Image
              src="/Iverson,Porter.png"
              alt="Porter Iverson's headshot"
              width={300}
              height={300}
            />
          </div>
        </header>

        {/* Horizontal Rule for separation */}
        <hr />

        {/* Summary Section */}
        <section>
          <h3>
            Summary
          </h3>
          <p>
            I am an enthusiastic MISM student at BYU. My academic journey has
            equipped me with foundational understanding of software engineering,
            web development, and product management, areas where I am eager to
            make a significant impact. With a strong analytical mindset, I am
            interested in finding solutions to everyday problems. I am excited
            to explore opportunities where I can blend my skills and passion to
            make a difference in the world.
          </p>
        </section>

        {/* Experience Section */}
        <section>
          <h3>
            Experience
          </h3>

          {/* Experience Item 1 */}
          <div>
            <h4>
              Student Business Analyst
            </h4>
            <p>
              Office of Information Technology | Provo, UT
            </p>
            <p>
              May 2025 – Present
            </p>
            <ul>
              <li>
                Visualize data to produce insights and make data driven decision
              </li>
              <li>
                Build dashboards to assist the budgeting for all technology
                assets for 5 higher education institutions
              </li>
              <li>
                Solve abstract problems by asking detailed questions and working
                closely with management
              </li>
            </ul>
          </div>

          {/* Experience Item 2 */}
          <div>
            <h4>
              Freelance Web Developer
            </h4>
            <p></p>
            <p>
              November 2024 – Present
            </p>
            <ul>
              <li>
                Scaled multiple projects to support small businesses from{" "}
                <a
                  href="/projects"
                >
                  caterers
                </a>{" "}
                to{" "}
                <a
                  href="/projects"
                >
                  tutors
                </a>
                , increased quote requests by 80%
              </li>
              <li>
                Designed and built complete functionality for{" "}
                <a
                  href="/projects"
                >
                  tour guides
                </a>{" "}
                to manage groups of 100+ high school students on international
                travel tours
              </li>
              <li>
                Participated in agile development cycles, including sprint
                planning, daily stand-ups, and retrospectives
              </li>
            </ul>
          </div>

          {/* Experience Item 3 */}
          <div>
            <h4>
              Systems Manager/Producer
            </h4>
            <p>
              The Insurance Center | Farr West, UT
            </p>
            <p>
              May 2024 – August 2025
            </p>
            <ul>
              <li>
                50% increase of prospective clients reached through email and
                text automation
              </li>
              <li>
                Articulate complex insurance information to clients while
                quoting and selling policies
              </li>
            </ul>
          </div>
        </section>

        {/* Education Section */}
        <section>
          <h3>
            Education
          </h3>
          <div>
            <h4>
              Master of Information Systems Management
            </h4>
            <p>
              Brigham Young University | Provo, UT
            </p>
            <p>
              September 2025 – April 2027
            </p>
          </div>
          <div>
            <h4>
              Bachelor of Science in Information Systems
            </h4>
            <p>
              Brigham Young University | Provo, UT
            </p>
            <p>
              September 2023 – April 2027
            </p>
          </div>
        </section>

        {/* Skills Section */}
        <section>
          <h3>
            Skills
          </h3>
          <div>
            <div>
              <h4>
                Programming Languages:
              </h4>
              <p> Python, JavaScript, TypeScript, SQL</p>
            </div>
            <div>
              <h4>Frontend:</h4>
              <p>React, Next.js, HTML, CSS, Tailwind CSS</p>
            </div>
            <div>
              <h4>Backend:</h4>
              <p>Node.js, Express.js, RESTful APIs, Supabase</p>
            </div>
            <div>
              <h4>Databases:</h4>
              <p>PostgreSQL, MySQL</p>
            </div>
            <div>
              <h4>Tools & Platforms:</h4>
              <p>Git, AWS, Vercel</p>
            </div>
            <div>
              <h4>Methodologies:</h4>
              <p>Agile, Scrum, Test-Driven Development (TDD)</p>
            </div>
          </div>
        </section>
        {/* Additional Experiences */}
        <section>
          <h3>
            Additional Experience
          </h3>
          <div>
            <div>
              <h4>Leadership Roles</h4>
<ul>
              <li>Student Body President, Fremont High School</li>
              <li>3 time Captain of High School Varsity Soccer Team</li>
              <li>Leadership Group of BYU Men&apos;s Soccer Team</li>
</ul>
            </div>
            <div>
              <h4>Languages</h4>
<ul>
              <li>English (native)</li>
              <li>Spanish, Advanced-Low (ACTFL)</li>
</ul>
            </div>
            <div>
              <h4>Awards</h4>
<ul>
              <li>Citizenship Award, 2020</li>
              <li>Men&apos;s Soccer MVP, 2019</li>
              <li>Eagle Scout, 2018</li>
</ul>
            </div>
          </div>
        </section>

</article>;
}
