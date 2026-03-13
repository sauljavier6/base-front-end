
const DashboardPage = () => {
  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-primary">
      <div className="flex h-screen overflow-hidden">
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-background-light">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-primary/5 shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-primary/60 text-sm font-medium">
                    Total Sales (MTD)
                  </p>
                  <span className="material-symbols-outlined text-green-500 bg-green-50 rounded-full p-1 text-base">
                    trending_up
                  </span>
                </div>
                <p className="text-3xl font-black text-primary">$45,280.00</p>
                <p className="text-xs text-green-600 font-bold">
                  +12.5% from last month
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-primary/5 shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-primary/60 text-sm font-medium">
                    Pending Approvals
                  </p>
                  <span className="material-symbols-outlined text-amber-500 bg-amber-50 rounded-full p-1 text-base">
                    pending_actions
                  </span>
                </div>
                <p className="text-3xl font-black text-primary">18</p>
                <p className="text-xs text-amber-600 font-bold">
                  4 high priority requests
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-primary/5 shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-primary/60 text-sm font-medium">
                    Total Clients
                  </p>
                  <span className="material-symbols-outlined text-blue-500 bg-blue-50 rounded-full p-1 text-base">
                    person_add
                  </span>
                </div>
                <p className="text-3xl font-black text-primary">1,240</p>
                <p className="text-xs text-blue-600 font-bold">+82 new this week</p>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-primary/10 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-primary/10 flex flex-wrap gap-4 items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-6">
                  <div className="flex border-b border-primary/10">
                    <button className="px-4 py-2 text-sm font-bold border-b-2 border-primary text-primary">
                      All Requests
                    </button>
                    <button className="px-4 py-2 text-sm font-bold text-primary/40 hover:text-primary transition-colors">
                      Pending
                    </button>
                    <button className="px-4 py-2 text-sm font-bold text-primary/40 hover:text-primary transition-colors">
                      Approved
                    </button>
                    <button className="px-4 py-2 text-sm font-bold text-primary/40 hover:text-primary transition-colors">
                      Rejected
                    </button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/40 text-lg">
                      search
                    </span>
                    <input
                      className="pl-10 pr-4 py-2 bg-primary/5 border-none rounded-lg text-sm w-64 focus:ring-1 focus:ring-primary"
                      placeholder="Search applications..."
                      type="text"
                    />
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-primary/5 hover:bg-primary/10 rounded-lg text-sm font-bold text-primary transition-colors">
                    <span className="material-symbols-outlined text-sm">
                      download
                    </span>
                    Export
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-primary/5 text-primary uppercase text-[10px] font-black tracking-widest">
                      <th className="px-6 py-4">Customer Name</th>
                      <th className="px-6 py-4">Phone Model</th>
                      <th className="px-6 py-4 text-right">Requested Credit</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary/5">
                    <tr className="hover:bg-primary/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                            JD
                          </div>
                          <p className="text-sm font-bold text-primary">John Doe</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-primary/70">
                        iPhone 15 Pro, 256GB Black
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-primary text-right">
                        $1,200.00
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                            Pending
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            className="p-2 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-lg">
                              visibility
                            </span>
                          </button>
                          <button
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Approve"
                          >
                            <span className="material-symbols-outlined text-lg">
                              check_circle
                            </span>
                          </button>
                          <button
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Deny"
                          >
                            <span className="material-symbols-outlined text-lg">
                              cancel
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="hover:bg-primary/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                            JS
                          </div>
                          <p className="text-sm font-bold text-primary">
                            Jane Smith
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-primary/70">
                        Samsung Galaxy S24 Ultra
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-primary text-right">
                        $1,450.00
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <span className="bg-green-100 text-green-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                            Approved
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="p-2 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-lg">
                              visibility
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="hover:bg-primary/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                            RB
                          </div>
                          <p className="text-sm font-bold text-primary">
                            Robert Brown
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-primary/70">
                        Google Pixel 8 Pro
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-primary text-right">
                        $999.00
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <span className="bg-red-100 text-red-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                            Rejected
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="p-2 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-lg">
                              visibility
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="hover:bg-primary/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                            ED
                          </div>
                          <p className="text-sm font-bold text-primary">
                            Emily Davis
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-primary/70">
                        iPhone 14 Plus 128GB
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-primary text-right">
                        $899.00
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                            Pending
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            className="p-2 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-lg">
                              visibility
                            </span>
                          </button>
                          <button
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Approve"
                          >
                            <span className="material-symbols-outlined text-lg">
                              check_circle
                            </span>
                          </button>
                          <button
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Deny"
                          >
                            <span className="material-symbols-outlined text-lg">
                              cancel
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="hover:bg-primary/[0.02] transition-colors group border-b-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs">
                            MW
                          </div>
                          <p className="text-sm font-bold text-primary">
                            Michael Wilson
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-primary/70">
                        OnePlus 12 Global Edition
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-primary text-right">
                        $750.00
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <span className="bg-green-100 text-green-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                            Approved
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="p-2 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-lg">
                              visibility
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between text-xs font-bold text-primary/60">
                <p>Showing 5 of 18 pending applications</p>
                <div className="flex items-center gap-2">
                  <button
                    className="size-8 flex items-center justify-center rounded border border-primary/10 bg-white hover:bg-primary hover:text-white transition-all disabled:opacity-30"
                    disabled
                  >
                    <span className="material-symbols-outlined text-sm">
                      chevron_left
                    </span>
                  </button>
                  <button className="size-8 flex items-center justify-center rounded border border-primary/10 bg-primary text-white transition-all">
                    1
                  </button>
                  <button className="size-8 flex items-center justify-center rounded border border-primary/10 bg-white hover:bg-primary hover:text-white transition-all">
                    2
                  </button>
                  <button className="size-8 flex items-center justify-center rounded border border-primary/10 bg-white hover:bg-primary hover:text-white transition-all">
                    3
                  </button>
                  <button className="size-8 flex items-center justify-center rounded border border-primary/10 bg-white hover:bg-primary hover:text-white transition-all">
                    <span className="material-symbols-outlined text-sm">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
