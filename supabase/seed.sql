insert into public.floors (name)
values ('Ground Floor'), ('1st Floor'), ('2nd Floor'), ('3rd Floor'), ('4th Floor'), ('5th Floor')
on conflict (name) do nothing;

insert into public.committee_members (name, role, responsibility)
values
  ('Rajesh Kumar', 'President', 'Final approvals, emergency decisions, resident leadership'),
  ('Srinivas Rao', 'Vice President', 'Supports president, complaint follow-up, resident coordination'),
  ('Anil Reddy', 'Secretary', 'Meetings, notices, documents, resident communication'),
  ('Prasad', 'Treasurer', 'Money collection, expense entry, receipts, monthly reports')
on conflict do nothing;

insert into public.collections (title, expected_amount, collected_amount, collection_month)
values
  ('June Maintenance', 24000, 21000, '2026-06-01'),
  ('Ganesh Festival Fund', 24000, 18000, '2026-06-01'),
  ('CCTV Repair Fund', 12000, 10000, '2026-06-01');

insert into public.expenses (title, amount, paid_to, expense_date, approved_by, fund_used, status, category)
values
  ('Water Motor Repair', 3500, 'Ramesh Electrician', '2026-06-12', 'President', 'Block Fund', 'Approved', 'Repairs'),
  ('Watchman Salary', 12000, 'Watchman', '2026-06-10', 'President', 'Block Fund', 'Approved', 'Staff'),
  ('Cleaning Staff Payment', 6000, 'Cleaning Staff', '2026-06-08', 'Treasurer + President', 'Maintenance Fund', 'Approved', 'Cleaning'),
  ('Stairs Light Repair', 1800, 'Electrician', '2026-06-06', '2nd Floor Incharge', '2nd Floor Fund', 'Approved', 'My Floor');

insert into public.announcements (title, body, notice_type)
values
  ('June Maintenance Reminder', 'Please pay before 10th June.', 'Payment Reminder'),
  ('Water Shutdown Notice', 'Water supply will be stopped from 10 AM to 12 PM.', 'Water Notice'),
  ('Ganesh Festival Meeting', 'Meeting at 7 PM near parking area.', 'Festival Notice'),
  ('Cleaning Schedule Update', 'Staircase cleaning every Monday and Thursday.', 'General Notice');

insert into public.emergency_contacts (label, name, phone)
values
  ('Call Security', 'Security Desk', null),
  ('Call President', 'Rajesh Kumar', null),
  ('Call Ambulance', '108', '108'),
  ('Call Police', '100', '100'),
  ('Call Fire', '101', '101');
