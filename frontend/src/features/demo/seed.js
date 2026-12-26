import { drives, initialState } from '../student/data'

export function createDemoState() {
  return {
    student: { ...initialState(), drives: structuredClone(drives) },
    officer: {
      students: [
        { id:'lantern-demo-student', name:'Mira Vale', registration:'LV-DEMO-027', department:'Computer Science', year:2027, cgpa:8.03, active:0, verification:'Verified', archived:false },
        { id:'student-002', name:'Ishan Rao', registration:'LV-DEMO-041', department:'Electronics', year:2027, cgpa:8.42, active:0, verification:'Pending', archived:false },
        { id:'student-003', name:'Nisha Sen', registration:'LV-DEMO-052', department:'Computer Science', year:2027, cgpa:7.61, active:1, verification:'Correction required', archived:false },
        { id:'student-004', name:'Kabir Shah', registration:'LV-DEMO-063', department:'Electronics', year:2026, cgpa:8.91, active:0, verification:'Verified', archived:false },
      ],
      companies: [
        { id:'company-1', name:'Lumen Quay', industry:'Developer tools', status:'Active' },
        { id:'company-2', name:'Fieldnote Studio', industry:'Research software', status:'Active' },
        { id:'company-3', name:'Copper Finch', industry:'Manufacturing software', status:'Active' },
        { id:'company-4', name:'Mosslight Cloud', industry:'Cloud infrastructure', status:'Active' },
        { id:'company-5', name:'Paper Kite Tools', industry:'Publishing software', status:'Active' },
      ],
      notifications: [
        { id:'officer-1', title:'Academic records require review', category:'Verification', read:false },
        { id:'officer-2', title:'Recruitment activity requires review', category:'Applications', read:false },
      ],
      activity: [],
    },
    recruiter: {
      recruiterId:'recruiter-lumen-01', companyId:'company-1', name:'Anaya Reed', designation:'Campus Recruitment Specialist', status:'Active',
      drives:[
        { ...structuredClone(drives.find(d=>d.id==='quay-software')), status:'Published', approval:'Approved', institutionId:'institution-lantern', assigned:true },
        { ...structuredClone(drives.find(d=>d.id==='quay-platform')), status:'Published', approval:'Approved', institutionId:'institution-lantern', assigned:true },
      ],
      institutions:[{id:'institution-lantern',name:'Lantern Vale Institute',status:'Approved'}],
      notifications:[{id:'recruiter-1',title:'New application for Software associate',category:'Applications',path:'applicants',read:false}],
      assessments:[], assessmentResults:[], evaluations:[], activity:[],
    },
  }
}
