import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, X, Loader2 } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import api from "@/services/api";

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState("");
  const [branch, setBranch] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [linkedinLink, setLinkedinLink] = useState("");
  const [publicProfile, setPublicProfile] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  // Parse current user robustly from localStorage
  const currentUserStr = localStorage.getItem('user');
  const storedData = currentUserStr ? (() => { try { return JSON.parse(currentUserStr); } catch { return null; } })() : null;
  const currentUserObj = storedData?.user ?? storedData?.data ?? storedData ?? null;
  const currentUserId = currentUserObj?.userId ?? currentUserObj?.id ?? null;

  useEffect(() => {
    if (!currentUserId) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await api.get(`/users/${currentUserId}`);
        const u = res.data;
        setUser(u);
        setName(u.fullName || "");
        setBio(u.bio || "");
        setSkills(u.skills || []);
        setInterests(u.interests || []);
        setBranch(u.branch?.name || u.branch || "");
        setGithubLink(u.githubLink || "");
        setLinkedinLink(u.linkedinLink || "");
        setAvatarPreview(u.profilePictureUrl || null);
        setCoverPreview(u.coverPhotoUrl || null);
        // Assuming we map public profile to some boolean
        setPublicProfile(true);
      } catch (err) {
        console.error("Failed to load profile", err);
        toast.error("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  const addChip = (arr: string[], setArr: (v: string[]) => void, input: string, setInput: (v: string) => void) => {
    if (input.trim() && !arr.includes(input.trim())) {
      setArr([...arr, input.trim()]);
      setInput("");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        if (type === 'avatar') {
          setAvatarPreview(base64String);
          await api.put('/users/profile-picture', { url: base64String });
          toast.success("Profile photo updated!");
        } else {
          setCoverPreview(base64String);
          await api.put('/users/cover-photo', { url: base64String });
          toast.success("Cover photo updated!");
        }

        // Update local storage so changes reflect immediately
        const currentStorage = JSON.parse(localStorage.getItem('user') || '{}');
        if (currentStorage.user) {
          if (type === 'avatar') currentStorage.user.profilePictureUrl = base64String;
          else currentStorage.user.coverPhotoUrl = base64String;
        }
        localStorage.setItem('user', JSON.stringify(currentStorage));

      } catch (err) {
        toast.error("Failed to upload image");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        fullName: name,
        bio: bio,
        skills: skills,
        interests: interests,
        githubLink: githubLink,
        linkedinLink: linkedinLink
      };

      const res = await api.put(`/users/profile`, payload);

      // Update local storage user if needed
      const currentStorage = JSON.parse(localStorage.getItem('user') || '{}');
      const updateData = {
        fullName: res.data.fullName,
        bio: res.data.bio,
        branch: res.data.branch,
        githubLink: res.data.githubLink,
        linkedinLink: res.data.linkedinLink
      };

      if (currentStorage.user) {
        currentStorage.user = { ...currentStorage.user, ...updateData };
      } else if (currentStorage.data) {
        currentStorage.data = { ...currentStorage.data, ...updateData };
      } else {
        Object.assign(currentStorage, updateData);
      }

      localStorage.setItem('user', JSON.stringify(currentStorage));

      toast.success("Profile updated!");
      navigate(-1);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to update profile");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout showBack>
        <div className="flex justify-center items-center h-full pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  const initials = name ? name.split(" ").map((n: string) => n[0]).join("") : "U";

  return (
    <AppLayout showBack title="Edit Profile" showSearch={false} showNotifications={false}>
      <div className="px-4 py-4 space-y-4 max-w-lg mx-auto">
        <div className="h-28 bg-gradient-to-r from-primary to-accent rounded-card relative overflow-hidden">
          {coverPreview && <img src={coverPreview} className="absolute inset-0 w-full h-full object-cover" />}
          <label className="absolute bottom-2 right-2 w-8 h-8 bg-card/80 backdrop-blur rounded-full flex items-center justify-center cursor-pointer">
            <Camera className="w-4 h-4" />
            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover')} />
          </label>
        </div>
        <div className="flex justify-center -mt-10">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent to-primary border-4 border-background flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
              {avatarPreview ? <img src={avatarPreview} className="w-full h-full object-cover" /> : initials}
            </div>
            <label className="absolute bottom-0 right-0 w-7 h-7 bg-accent rounded-full flex items-center justify-center border-2 border-background cursor-pointer">
              <Camera className="w-3 h-3 text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
            </label>
          </div>
        </div>

        <Input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="rounded-lg" />
        <Input placeholder="Branch (e.g. CSE, ECE)" value={branch} disabled className="rounded-lg opacity-60" title="Contact admin to change branch" />
        <Textarea placeholder="Bio" value={bio} onChange={e => setBio(e.target.value)} className="rounded-lg" />

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Social Links</p>
          <Input placeholder="GitHub Link" value={githubLink} onChange={e => setGithubLink(e.target.value)} className="rounded-lg" />
          <Input placeholder="LinkedIn Link" value={linkedinLink} onChange={e => setLinkedinLink(e.target.value)} className="rounded-lg" />
        </div>

        <div>
          <p className="text-sm font-medium text-foreground mb-2">Skills</p>
          <div className="flex flex-wrap gap-1 mb-2">
            {skills.map(s => <span key={s} className="flex items-center gap-1 px-2 py-1 bg-accent/10 text-accent text-xs rounded-full">{s}<button onClick={() => setSkills(skills.filter(x => x !== s))}><X className="w-3 h-3" /></button></span>)}
          </div>
          <Input placeholder="Add skill..." value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addChip(skills, setSkills, skillInput, setSkillInput))} className="rounded-lg" />
        </div>

        <div>
          <p className="text-sm font-medium text-foreground mb-2">Interests</p>
          <div className="flex flex-wrap gap-1 mb-2">
            {interests.map(i => <span key={i} className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">{i}<button onClick={() => setInterests(interests.filter(x => x !== i))}><X className="w-3 h-3" /></button></span>)}
          </div>
          <Input placeholder="Add interest..." value={interestInput} onChange={e => setInterestInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addChip(interests, setInterests, interestInput, setInterestInput))} className="rounded-lg" />
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Privacy</h3>
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground">Public Profile</span>
            <Switch checked={publicProfile} onCheckedChange={setPublicProfile} />
          </div>
        </div>

        <Button className="w-full rounded-lg" disabled={saving} onClick={handleSave}>
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
        </Button>
      </div>
    </AppLayout>
  );
};

export default EditProfile;
