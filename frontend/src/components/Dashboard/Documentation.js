import React, { useState } from 'react';
import {
    Button, Dialog, DialogContent, IconButton, NativeSelect, Toolbar, Tooltip, useMediaQuery,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { FaBook, FaTimes } from 'react-icons/fa';
import Markdown from 'markdown-to-jsx';
import documents from '../../documents.json';

const repository = 'zhravan/github-readme-quotes';
const useStyles = makeStyles(theme => ({
    toolbar: {
        background: theme.palette.background.paper,
        justifyContent: 'space-between',
        '& .MuiNativeSelect-icon': { color: 'inherit' },
        '& option': { background: theme.palette.background.paper },
    },
    content: {
        overflowWrap: 'anywhere',
        '& .paragraph': { margin: '1em 0' },
        '& img': { maxWidth: '100%' },
        '& pre, & table': { display: 'block', overflowX: 'auto' },
        '& pre': { padding: theme.spacing(2), background: theme.palette.action.hover },
        '& a': { color: 'inherit', textDecoration: 'underline' },
    },
}));

export default function Documentation() {
    const classes = useStyles();
    const fullScreen = useMediaQuery(theme => theme.breakpoints.down('xs'));
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState(documents[0].file);
    const [loadExternal, setLoadExternal] = useState(false);
    const close = () => {
        setOpen(false);
        setLoadExternal(false);
    };

    function DocImage({ src, alt = '', width, height, title }) {
        const base = `https://raw.githubusercontent.com/${repository}/main/`;
        const url = new URL(src, base);
        if (url.protocol !== 'https:' || (!url.href.startsWith(base) && !loadExternal)) {
            return <span>{alt || url.hostname}</span>;
        }
        // Set the policy before src, which can start a request immediately.
        return <img alt={alt} width={width} height={height} title={title}
            loading="lazy" referrerPolicy="no-referrer" src={url.href} />;
    }

    function DocLink({ href, children, ...props }) {
        const url = new URL(href, `https://github.com/${repository}/blob/main/${file}`);
        return <a {...props} href={url.href} target="_blank" rel="noreferrer">{children}</a>;
    }

    return (
        <>
            <Tooltip title="Documentation">
                <IconButton color="inherit" aria-label="Documentation" onClick={() => setOpen(true)}>
                    <FaBook size={20} />
                </IconButton>
            </Tooltip>
            <Dialog open={open} onClose={close} fullWidth fullScreen={fullScreen}
                maxWidth="md" PaperProps={{ 'aria-label': 'Documentation' }}>
                <Toolbar className={classes.toolbar}>
                    <NativeSelect value={file} inputProps={{ 'aria-label': 'Document' }}
                        onChange={event => setFile(event.target.value)}>
                        {documents.map(doc => (
                            <option key={doc.file} value={doc.file}>{doc.title}</option>
                        ))}
                    </NativeSelect>
                    <IconButton color="inherit" onClick={close} aria-label="Close documentation">
                        <FaTimes size={20} />
                    </IconButton>
                </Toolbar>
                <DialogContent key={file} dividers className={classes.content}>
                    {file === 'README.md' && !loadExternal && (
                        <Button variant="outlined" size="small" onClick={() => setLoadExternal(true)}>
                            Load external images
                        </Button>
                    )}
                    <Markdown options={{ overrides: {
                        a: DocLink,
                        img: DocImage,
                        // Some Markdown paragraphs wrap block-level HTML such as headings.
                        p: { component: 'div', props: { className: 'paragraph' } },
                    } }}>
                        {documents.find(doc => doc.file === file).content}
                    </Markdown>
                </DialogContent>
            </Dialog>
        </>
    );
}
