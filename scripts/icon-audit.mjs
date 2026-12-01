#!/usr/bin/env node
// Icon audit script - finds icon usage patterns for common actions

import {readFileSync, readdirSync} from 'fs';
import {join, extname} from 'path';

const COMPONENTS_DIR = join(process.cwd(), 'ui/src/components');

const ICON_ACTION_MAP = {
    // Create/Add actions
    'create': ['SparklesIcon', 'PlusIcon', 'PlusCircleIcon', 'MagicWandIcon'],
    'add': ['PlusIcon', 'PlusCircleIcon'],
    'new': ['PlusIcon', 'SparklesIcon'],
    'generate': ['SparklesIcon', 'MagicWandIcon', 'BrainIcon'],
    'ai': ['SparklesIcon', 'BrainIcon', 'CpuChipIcon'],
    
    // Respond/Reply actions
    'respond': ['ArrowRightIcon', 'SendIcon', 'ResponseIcon', 'MessageSquareIcon', 'MessageIcon', 'ReplyIcon'],
    'reply': ['ArrowRightIcon', 'SendIcon', 'ResponseIcon', 'MessageSquareIcon', 'MessageIcon'],
    'send': ['SendIcon', 'ArrowRightIcon'],
    'chat': ['MessageIcon', 'MessageSquareIcon', 'ChatIcon'],
    
    // Connect actions
    'connect': ['UserPlusIcon', 'LinkIcon', 'NetworkIcon', 'WorldIcon'],
    'follow': ['UserPlusIcon', 'ThumbsUpIcon'],
    
    // Edit actions
    'edit': ['EditIcon', 'PencilIcon', 'PenIcon'],
    'settings': ['SettingsIcon', 'CogIcon', 'Cog6ToothIcon'],
    
    // Delete/Remove actions
    'delete': ['TrashIcon', 'Trash2Icon', 'XMarkIcon', 'XIcon'],
    'remove': ['TrashIcon', 'XMarkIcon', 'MinusIcon', 'MinusCircleIcon'],
    
    // Navigation
    'next': ['ArrowRightIcon', 'ChevronRightIcon'],
    'previous': ['ArrowLeftIcon', 'ChevronLeftIcon'],
    'back': ['ArrowLeftIcon', 'ChevronLeftIcon'],
    'forward': ['ArrowRightIcon', 'ChevronRightIcon'],
    
    // Toggle/Expand
    'expand': ['ChevronDownIcon', 'ChevronRightIcon', 'PlusIcon'],
    'collapse': ['ChevronUpIcon', 'ChevronLeftIcon', 'MinusIcon'],
    
    // Search
    'search': ['SearchIcon', 'SearchSparkleIcon', 'MagnifyingGlassIcon'],
    'filter': ['FilterIcon', 'FunnelIcon', 'SlidersIcon'],
    
    // Help
    'help': ['HelpIcon', 'HelpCircleIcon', 'QuestionMarkCircleIcon', 'InfoIcon'],
};

function findTSXFiles(dir) {
    const files = [];
    const entries = readdirSync(dir, {withFileTypes: true});
    
    for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...findTSXFiles(fullPath));
        } else if (extname(entry.name) === '.tsx') {
            files.push(fullPath);
        }
    }
    return files;
}

function extractIconUsages(content) {
    const usages = [];
    
    // Match icon={<IconName />} or icon={IconName} or icon={<IconName className="..." />}
    const iconRegex = /icon\s*=\s*[{(]?\s*([A-Z][a-zA-Z]*Icon)/g;
    let match;
    while ((match = iconRegex.exec(content)) !== null) {
        usages.push(match[1]);
    }
    
    // Match leftIcon, rightIcon
    const sideIconRegex = /(?:left|right)Icon\s*=\s*[{(]?\s*([A-Z][a-zA-Z]*Icon)/g;
    while ((match = sideIconRegex.exec(content)) !== null) {
        usages.push(match[1]);
    }
    
    return usages;
}

function getContext(content, iconName) {
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(iconName)) {
            // Get surrounding context
            const start = Math.max(0, i - 3);
            const end = Math.min(lines.length, i + 4);
            return lines.slice(start, end).join('\n');
        }
    }
    return '';
}

function main() {
    const files = findTSXFiles(COMPONENTS_DIR);
    console.log(`Scanning ${files.length} TSX files...\n`);
    
    const iconUsage = new Map();
    const actionIconMap = new Map();
    
    for (const file of files) {
        const content = readFileSync(file, 'utf-8');
        const usages = extractIconUsages(content);
        
        for (const icon of usages) {
            if (!iconUsage.has(icon)) {
                iconUsage.set(icon, []);
            }
            iconUsage.get(icon).push({file: file.replace(COMPONENTS_DIR + '/', ''), context: getContext(content, icon)});
        }
    }
    
    // Group by action concept
    console.log('=== ICON USAGE BY ACTION CONCEPT ===\n');
    
    for (const [action, icons] of Object.entries(ICON_ACTION_MAP)) {
        const foundIcons = icons.filter(icon => iconUsage.has(icon));
        if (foundIcons.length > 0) {
            console.log(`\n${action.toUpperCase()}:`);
            for (const icon of foundIcons) {
                const usages = iconUsage.get(icon);
                console.log(`  ${icon} (${usages.length} usages)`);
                for (const usage of usages.slice(0, 3)) {
                    console.log(`    - ${usage.file}`);
                }
                if (usages.length > 3) {
                    console.log(`    ... and ${usages.length - 3} more`);
                }
            }
            
            // Flag duplicates
            if (foundIcons.length > 1) {
                console.log(`  ⚠️  MULTIPLE ICONS FOR "${action}": ${foundIcons.join(', ')}`);
            }
        }
    }
    
    // All icons sorted by usage count
    console.log('\n\n=== ALL ICONS BY USAGE COUNT ===\n');
    const sortedIcons = [...iconUsage.entries()].sort((a, b) => b[1].length - a[1].length);
    for (const [icon, usages] of sortedIcons) {
        console.log(`${icon}: ${usages.length} usages`);
    }
    
    // Check for unused icons
    const allDefinedIcons = new Set();
    const iconsFile = readFileSync(join(COMPONENTS_DIR, 'ui/icons.tsx'), 'utf-8');
    const definedIconMatches = iconsFile.match(/export function ([A-Z][a-zA-Z]*Icon)/g);
    if (definedIconMatches) {
        for (const match of definedIconMatches) {
            allDefinedIcons.add(match.replace('export function ', ''));
        }
    }
    
    console.log('\n\n=== UNUSED ICONS ===\n');
    for (const icon of allDefinedIcons) {
        if (!iconUsage.has(icon)) {
            console.log(`${icon} - NOT USED`);
        }
    }
}

main();