import {
  ChevronRight,
  MoreVertical,
  MessageSquare,
} from 'lucide-react';
import {
  statsData,
  recentStudents,
  messages,
  teacherDetails,
  calendarEvents,
} from '../data/mockData';

export default function Dashboard() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        {statsData.map((stat) => (
          <div key={stat.id} className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`w-14 h-14 ${stat.color} rounded-full flex items-center justify-center text-white text-2xl`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">School Performance</h2>
            <div className="flex space-x-2">
              <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-lg text-sm">This Year</span>
              <span className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm">Last Year</span>
            </div>
          </div>
          <div className="h-64 relative">
            <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradPurple" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: 'rgb(147, 51, 234)', stopOpacity: 0.2 }} />
                  <stop offset="100%" style={{ stopColor: 'rgb(147, 51, 234)', stopOpacity: 0 }} />
                </linearGradient>
                <linearGradient id="gradRed" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: 'rgb(239, 68, 68)', stopOpacity: 0.2 }} />
                  <stop offset="100%" style={{ stopColor: 'rgb(239, 68, 68)', stopOpacity: 0 }} />
                </linearGradient>
              </defs>
              <path
                d="M 0 120 Q 100 80, 200 100 T 400 80 T 600 40"
                fill="url(#gradPurple)"
                stroke="rgb(147, 51, 234)"
                strokeWidth="2"
              />
              <path
                d="M 0 160 Q 100 140, 200 150 T 400 130 T 600 100"
                fill="url(#gradRed)"
                stroke="rgb(239, 68, 68)"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">School Overview</h2>
            <button className="text-blue-600 text-sm">View</button>
          </div>
          <div className="flex items-end justify-between h-48 space-x-2">
            {[80, 70, 90, 95, 85, 60, 75].map((height, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-blue-900 rounded-t-lg transition-all hover:bg-blue-800"
                  style={{ height: `${height}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-gray-500">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">School Calendar</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>May 2023</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <div key={day} className="text-gray-500 font-medium py-2">
                {day}
              </div>
            ))}
            {calendarEvents.map((event) => (
              <div
                key={event.date}
                className={`py-2 rounded-lg ${
                  event.hasEvent
                    ? 'bg-red-500 text-white'
                    : event.date === 5
                    ? 'bg-red-500 text-white'
                    : 'hover:bg-gray-100'
                }`}
              >
                {event.date}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Teacher Details</h2>
              <button className="text-blue-600 text-sm">See all</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Subject</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Class</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Email address</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Gender</th>
                  </tr>
                </thead>
                <tbody>
                  {teacherDetails.map((teacher) => (
                    <tr key={teacher.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-800">{teacher.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{teacher.subject}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{teacher.class}</td>
                      <td className="py-3 px-4 text-sm text-blue-600">{teacher.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          teacher.gender === 'Male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'
                        }`}>
                          {teacher.gender}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Recent Students</h2>
            <button className="text-blue-600 text-sm">View more</button>
          </div>
          <div className="space-y-4">
            {recentStudents.map((student) => (
              <div key={student.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {student.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.class}</p>
                  </div>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded">
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Messages</h2>
            <button className="text-blue-600 text-sm">View all</button>
          </div>
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {message.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-800">{message.sender}</p>
                    <span className="text-xs text-gray-500">{message.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{message.message}</p>
                </div>
                <MessageSquare className="w-5 h-5 text-gray-400 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
