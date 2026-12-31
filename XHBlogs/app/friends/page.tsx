import Navbar from '../../components/Navbar';
import FriendsBoard from './FriendsBoard';

export const metadata = {
  title: '友链',
  description: '赛博刹那的灵感收藏、朋友们的个人站，以及友链交换留言板。',
};

export default function FriendsPage() {
  return (
    <>
      <Navbar />
      <FriendsBoard />
    </>
  );
}
