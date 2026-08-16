import { redirect } from 'next/navigation';

const NotesPage = () => {
  redirect('/notes/filter/all');
};

export default NotesPage;