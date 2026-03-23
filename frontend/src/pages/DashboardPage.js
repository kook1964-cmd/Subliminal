import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { MainLayout } from '../components/MainLayout';
import { Plus, Edit2, Trash2, Play, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function DashboardPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const { token } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const fetchBoards = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/boards`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBoards(response.data);
    } catch (error) {
      console.error('Failed to fetch boards:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) return;
    
    setCreating(true);
    try {
      const response = await axios.post(`${API}/boards`, {
        title: newBoardTitle,
        background_type: 'color',
        background_value: '#0A0908',
        elements: [],
        sounds: []
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowCreateDialog(false);
      setNewBoardTitle('');
      navigate(`/board/${response.data.id}`);
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteBoard = async () => {
    if (!selectedBoard) return;
    
    try {
      await axios.delete(`${API}/boards/${selectedBoard.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBoards(prev => prev.filter(b => b.id !== selectedBoard.id));
      setShowDeleteDialog(false);
      setSelectedBoard(null);
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const openDeleteDialog = (board, e) => {
    e.stopPropagation();
    setSelectedBoard(board);
    setShowDeleteDialog(true);
  };

  const getBoardPreview = (board) => {
    if (board.background_type === 'image' && board.background_value) {
      return board.background_value;
    }
    // Find first image element
    const imageElement = board.elements?.find(el => el.type === 'image');
    if (imageElement?.src) return imageElement.src;
    return null;
  };

  return (
    <MainLayout>
      <div className="p-4 sm:p-8" data-testid="dashboard-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-light text-[#F5F0E6]"
          >
            {t('myVisionBoards')}
          </motion.h1>
          
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="h-11 px-6 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full btn-glow"
            data-testid="create-board-btn"
          >
            <Plus className="w-5 h-5 me-2" />
            {t('createNewBoard')}
          </Button>
        </div>

        {/* Boards Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="spinner" />
          </div>
        ) : boards.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-[#141311] flex items-center justify-center mx-auto mb-6">
              <Plus className="w-10 h-10 text-[#8A857A]" />
            </div>
            <h2 className="text-xl text-[#F5F0E6] mb-2">{t('createNewBoard')}</h2>
            <p className="text-[#8A857A] mb-6">{t('wheelSubtitle')}</p>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="h-11 px-6 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
            >
              {t('createNewBoard')}
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {boards.map((board, index) => {
                const preview = getBoardPreview(board);
                return (
                  <motion.div
                    key={board.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate(`/board/${board.id}`)}
                    className="group relative aspect-[4/3] rounded-3xl overflow-hidden cursor-pointer card-hover border border-white/5"
                    style={{
                      backgroundColor: board.background_type === 'color' ? board.background_value : '#141311'
                    }}
                    data-testid={`board-card-${board.id}`}
                  >
                    {preview && (
                      <img
                        src={preview}
                        alt={board.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                    
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    {/* Content */}
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="text-lg text-[#F5F0E6] font-medium mb-1">
                        {board.title || t('untitledBoard')}
                      </h3>
                      <p className="text-sm text-[#8A857A]">
                        {board.elements?.length || 0} {t('elements')} • {board.sounds?.length || 0} {t('sounds')}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="absolute top-4 end-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-full bg-black/40 backdrop-blur-sm hover:bg-black/60"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="w-4 h-4 text-white" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-[#141311] border-white/10">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/board/${board.id}`);
                            }}
                            className="text-[#F5F0E6] focus:bg-white/5"
                          >
                            <Edit2 className="w-4 h-4 me-2" />
                            {t('editBoard')}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/take5/${board.id}`);
                            }}
                            className="text-[#F5F0E6] focus:bg-white/5"
                          >
                            <Play className="w-4 h-4 me-2" />
                            {t('take5')}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => openDeleteDialog(board, e)}
                            className="text-red-400 focus:bg-white/5 focus:text-red-400"
                          >
                            <Trash2 className="w-4 h-4 me-2" />
                            {t('deleteBoard')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Create Board Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent className="bg-[#141311] border-white/10 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#F5F0E6]">{t('createNewBoard')}</DialogTitle>
              <DialogDescription className="text-[#8A857A]">
                {language === 'ar' ? 'أدخل عنوانًا للوحة الرؤية الجديدة' : 'Enter a title for your new vision board'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder={t('boardTitle')}
                value={newBoardTitle}
                onChange={(e) => setNewBoardTitle(e.target.value)}
                className="bg-[#0A0908] border-white/10 text-[#F5F0E6] h-12 rounded-xl"
                data-testid="board-title-input"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateBoard()}
              />
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  className="flex-1 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
                >
                  {t('cancel')}
                </Button>
                <Button
                  onClick={handleCreateBoard}
                  disabled={creating || !newBoardTitle.trim()}
                  className="flex-1 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
                  data-testid="confirm-create-btn"
                >
                  {creating ? <div className="spinner w-5 h-5" /> : t('createNewBoard')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent className="bg-[#141311] border-white/10">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[#F5F0E6]">{t('deleteBoard')}</AlertDialogTitle>
              <AlertDialogDescription className="text-[#8A857A]">
                {t('confirmDelete')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full">
                {t('cancel')}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteBoard}
                className="bg-red-500 hover:bg-red-600 text-white rounded-full"
                data-testid="confirm-delete-btn"
              >
                {t('delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
