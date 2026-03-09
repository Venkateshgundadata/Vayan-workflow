import prisma from "@/lib/db";
import { format } from "date-fns";
import PdfUploadButton from "@/components/PdfUploadButton";
import { FileText, Clock, FileCheck } from "lucide-react";

export const dynamic = 'force-dynamic'; // ensure it fetches fresh data

export default async function Dashboard() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500">
              Vayan Group Automation Workflow
            </h1>
            <p className="text-gray-500 mt-2">Manage GM Quality SPPS and Sorting Projects</p>
          </div>
          <PdfUploadButton />
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
                  <th className="py-4 px-6">ID</th>
                  <th className="py-4 px-6">Supplier</th>
                  <th className="py-4 px-6">Part Numbers</th>
                  <th className="py-4 px-6 text-center">Documents</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {projects.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      No projects found. Waiting for SPPS Webhooks...
                    </td>
                  </tr>
                ) : (
                  projects.map((proj) => (
                    <tr key={proj.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 text-gray-400 font-mono text-xs">{proj.id.substring(0, 8)}</td>
                      <td className="py-4 px-6 font-medium text-gray-900">{proj.supplierName}</td>
                      <td className="py-4 px-6 text-gray-600">{proj.partNumbers}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-4">
                          <a
                            href={`/api/projects/${proj.id}/documents?type=work-instruction`}
                            target="_blank"
                            className="flex flex-col items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                            title="Work Instruction"
                          >
                            <FileText size={16} />
                            <span>WI</span>
                          </a>
                          <a
                            href={`/api/projects/${proj.id}/documents?type=service-agreement`}
                            target="_blank"
                            className="flex flex-col items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 transition-colors"
                            title="Service Agreement"
                          >
                            <FileCheck size={16} />
                            <span>SA</span>
                          </a>
                          <a
                            href={`/api/projects/${proj.id}/documents?type=time-study`}
                            target="_blank"
                            className="flex flex-col items-center gap-1 text-xs text-orange-600 hover:text-orange-800 transition-colors"
                            title="Time Study"
                          >
                            <Clock size={16} />
                            <span>TS</span>
                          </a>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-gray-500">{format(new Date(proj.createdAt), 'MMM d, yyyy')}</td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${proj.status === 'New' ? 'bg-blue-100 text-blue-800' :
                          proj.status === 'Pending Approval' ? 'bg-yellow-100 text-yellow-800' :
                            proj.status === 'Sorting Started' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                          }`}>
                          {proj.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <a href={`/api/projects/${proj.id}/approve`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:text-indigo-900 font-medium text-sm">
                          [Approve Project]
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div >
    </main >
  );
}
