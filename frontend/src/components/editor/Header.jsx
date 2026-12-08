import React, { useState, useRef, useEffect } from 'react';
import { ActionIcon, Menu, SegmentedControl, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import { IconAdjustmentsHorizontal } from '@tabler/icons-react';
import { useProject } from '../../context/ProjectContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoginModal from '../common/LoginModal';
import { getFileKind } from '../../utils/fileFormatUtils';

export default function Header({ toggleLeftSidebar, density, setDensity }) {
    const { project, setIsPreviewOpen, loadProject, importAssetFile, saveStatus } = useProject();
    const { user, logout } = useAuth();
    const { addToast } = useToast();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const mobileMenuRef = useRef(null);

    // Close mobile menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
                setIsMobileMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handlePreview = () => {
        setIsPreviewOpen(true);
    };

    const handleImportFile = async (file, closeMenu = false) => {
        if (!file) return;
        const kind = getFileKind(file);

        if (kind === 'zpl') {
            const reader = new FileReader();
            reader.onload = (event) => loadProject(event.target.result, file.name);
            reader.readAsText(file);
        } else {
            const result = await importAssetFile(file);
            if (!result.success) {
                addToast(result.error || 'Failed to import file', 'error');
            } else {
                addToast(result.notice || `${kind === 'pdf' ? 'PDF' : 'Image'} imported into the active label`, 'success');
            }
        }

        if (closeMenu) setIsMobileMenuOpen(false);
    };

    return (
        <>
            <header className="grid grid-cols-[1fr_auto_1fr] items-center h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 shrink-0">
                {/* Left Side: Hamburger (mobile) */}
                <div className="flex items-center gap-3">
                    <button id="hamburger-btn" onClick={toggleLeftSidebar} className="lg:hidden p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <i className="fa-solid fa-bars text-xl"></i>
                    </button>

                    <Link to="/" className="p-1 flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                            <img className="shrink-0 cursor-pointer" src="/favicon.svg" alt="Logo" title="Back to Home" />
                        </div>
                        <span className="text-xl font-bold text-brand inline-block">Html2ZPL</span>
                    </Link>
                </div>

                {/* Center: Google Docs-style save state */}
                <div className="justify-self-center text-xs font-medium min-w-[96px] text-center">
                    {user && project && project.id ? (
                        saveStatus === 'saving' ? (
                            <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                <i className="fa-solid fa-circle-notch fa-spin text-brand-500"></i>
                                Saving
                            </span>
                        ) : saveStatus === 'saved' ? (
                            <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                <i className="fa-solid fa-check text-green-500"></i>
                                Saved
                            </span>
                        ) : saveStatus === 'unsaved' ? (
                            <span className="text-gray-400 dark:text-gray-500">Unsaved</span>
                        ) : saveStatus === 'error' ? (
                            <span className="inline-flex items-center gap-1.5 text-red-500">
                                <i className="fa-solid fa-circle-exclamation"></i>
                                Error
                            </span>
                        ) : null
                    ) : (
                        <span className="text-gray-400 dark:text-gray-500">Local</span>
                    )}
                </div>

                {/* Right Side: Actions + User */}
                <div id="rightPanel" className="justify-self-end flex items-center gap-2">
                    <div className="hidden xl:block">
                        <SegmentedControl
                            size="xs"
                            value={density}
                            onChange={setDensity}
                            data={[
                                { label: 'Compact', value: 'compact' },
                                { label: 'Normal', value: 'normal' },
                                { label: 'Spacious', value: 'spacious' },
                            ]}
                            aria-label="Editor density"
                        />
                    </div>

                    <div className="hidden lg:block xl:hidden">
                        <Menu position="bottom-end" withinPortal>
                            <Menu.Target>
                                <ActionIcon variant="default" aria-label="Editor density settings">
                                    <IconAdjustmentsHorizontal size={17} />
                                </ActionIcon>
                            </Menu.Target>
                            <Menu.Dropdown>
                                <Menu.Label>Editor density</Menu.Label>
                                <SegmentedControl
                                    fullWidth
                                    size="xs"
                                    value={density}
                                    onChange={setDensity}
                                    data={[
                                        { label: 'Compact', value: 'compact' },
                                        { label: 'Normal', value: 'normal' },
                                        { label: 'Spacious', value: 'spacious' },
                                    ]}
                                    aria-label="Editor density"
                                />
                            </Menu.Dropdown>
                        </Menu>
                    </div>
                    {/* Desktop Actions */}
                    <div className="hidden lg:flex items-center gap-3">


                        <button
                            onClick={handlePreview}
                            className="w-10 h-10 inline-flex items-center justify-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
                            title="Export label"
                            aria-label="Export label">
                            <i className="fa-solid fa-download"></i>
                        </button>

                        <label
                            className="w-10 h-10 inline-flex items-center justify-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer"
                            title="Import ZPL, PNG, or PDF"
                            aria-label="Import ZPL, PNG, or PDF">
                            <i className="fa-solid fa-upload"></i>
                            <input
                                type="file"
                                className="hidden"
                                onChange={(e) => handleImportFile(e.target.files[0]).finally(() => { e.target.value = null; })}
                            />
                        </label>

                        {/* ... (User Session Logic) ... */}
                        {user ? (
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{user.username}</span>
                                <button onClick={logout} className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium">
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => setIsLoginModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-brand-700">
                                Login
                            </button>
                        )}
                    </div>
                    {/* Mobile Menu Button */}
                    <div className="lg:hidden relative" ref={mobileMenuRef}>
                        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none">
                            <i className="fa-solid fa-ellipsis-vertical text-xl"></i>
                        </button>

                        {/* Mobile Dropdown */}
                        {isMobileMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 py-1">
                                <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
                                    <Text size="xs" fw={600} mb={6}>Editor density</Text>
                                    <SegmentedControl
                                        fullWidth
                                        size="xs"
                                        value={density}
                                        onChange={setDensity}
                                        data={[
                                            { label: 'Compact', value: 'compact' },
                                            { label: 'Normal', value: 'normal' },
                                            { label: 'Spacious', value: 'spacious' },
                                        ]}
                                        aria-label="Editor density"
                                    />
                                </div>
                                <button
                                    onClick={() => {
                                        handlePreview();
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className="w-full h-10 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    title="Export label"
                                    aria-label="Export label">
                                    <i className="fa-solid fa-download"></i>
                                </button>
                                <label className="w-full h-10 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                    title="Import ZPL, PNG, or PDF"
                                    aria-label="Import ZPL, PNG, or PDF">
                                    <i className="fa-solid fa-upload"></i>
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => handleImportFile(e.target.files[0], true).finally(() => { e.target.value = null; })}
                                    />
                                </label>

                                <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                                {user ? (
                                    <>
                                        <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 font-medium">Signed in as {user.username}</div>
                                        <button
                                            onClick={() => {
                                                logout();
                                                setIsMobileMenuOpen(false);
                                            }}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                                            <i className="fa-solid fa-right-from-bracket w-4 text-center"></i>
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => {
                                            setIsLoginModalOpen(true);
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-brand-600 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                                        <i className="fa-solid fa-right-to-bracket w-4 text-center"></i>
                                        Login
                                    </button>
                                )}
                            </div>
                        )}

                    </div>

                    {/* GitHub Link */}
                    <a
                        href="https://github.com/retreat896/html2zpl"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full bg-gray-800 dark:bg-white flex items-center justify-center text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors"
                        title="View on GitHub">
                        <i className="fa-brands fa-github text-xl"></i>
                    </a>
                </div>
            </header>

            <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
        </>
    );
}
